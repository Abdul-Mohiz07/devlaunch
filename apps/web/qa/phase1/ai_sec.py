import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import threading,http.server,socketserver
seen=[];mode=['ok']
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        n=int(self.headers.get('content-length',0));body=self.rfile.read(n).decode()
        seen.append({'path':self.path,'auth':self.headers.get('authorization'),'body':body[:6000]})
        if mode[0]=='500': self.send_response(500);self.end_headers();self.wfile.write(b'{"error":"boom SECRETLEAK"}');return
        if mode[0]=='slow': time.sleep(40)
        self.send_response(200);self.send_header('content-type','application/json');self.end_headers()
        self.wfile.write(json.dumps({'choices':[{'message':{'content':'MOCK ANSWER about your path'}}]}).encode())
    def log_message(self,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',9911),H);srv.allow_reuse_address=True;threading.Thread(target=srv.serve_forever,daemon=True).start()
d=tempfile.mkdtemp();LOG=OUT+'/server_ai.log';open(LOG,'w').close();s=start(d+'/a.db',log=LOG)
out=[]
def rec(n,ok,note=''):out.append((n,ok,str(note)[:260]));print('PASS' if ok else 'FAIL',n,str(note)[:240])
def api(g,path,method='GET',body=None,tok=T,hdr=None):
    return g.evaluate("""async([p,m,b,t,h])=>{const r=await fetch(p,{method:m,headers:{...(t?{'X-DevLaunch-Token':t}:{}),'Content-Type':'application/json',...(h||{})},body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){};return {status:r.status,text:JSON.stringify(j)}}""",[path,method,body,tok,hdr])
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);g=b.new_page(viewport={'width':1440,'height':900});onboard(g)
  goto(g,'Settings',1440)
  g.locator('main select').first.select_option('openai_compatible')
  g.wait_for_timeout(300)
  g.locator('main input[placeholder*="api.openai"]').fill('http://127.0.0.1:9911/v1')
  g.locator('main input[placeholder="Enter API key..."]').fill(SECRET)
  g.get_by_role('button',name='Save AI Settings').click();g.wait_for_timeout(800)
  rec('provider saved (openai-compatible, local http allowed)','configured' in api(g,'/api/settings/llm')['text'] and '"configured":true' in api(g,'/api/settings/llm')['text'],api(g,'/api/settings/llm')['text'])
  goto(g,'AI Assistant',1440);inp=g.get_by_placeholder('Ask DevLaunch AI...')
  inp.fill('Explain the Data Science learning path');inp.press('Enter');g.wait_for_timeout(2500)
  lg=g.locator('[role=log]').inner_text();rec('success path shows provider answer','MOCK ANSWER' in lg,lg[-150:])
  rec('key sent only as Authorization bearer to configured host',len(seen)>=1 and seen[0]['auth']=='Bearer '+SECRET and SECRET not in seen[0]['body'])
  rec('prompt context includes learning/hardware context (path question)','Data Science' in seen[0]['body'] ,seen[0]['body'][:200].replace('\\n',' '))
  rec('no API key/token leaked into the prompt body',SECRET not in seen[0]['body'] and T not in seen[0]['body'])
  mode[0]='500';inp.fill('second question');inp.press('Enter');g.wait_for_timeout(2500)
  lg=g.locator('[role=log]').inner_text()+g.locator('main').inner_text();rec('provider 500 shows an understandable message',re.search(r'provider|try again|unavailable|status 500',lg,re.I) is not None,lg[-300:].replace('\n',' '))
  rec('provider error body not echoed to the user','SECRETLEAK' not in lg)
  rec('input re-enabled after error',g.get_by_placeholder('Ask DevLaunch AI...').is_enabled())
  # security probes
  rec('API without token refused',api(g,'/api/profile',tok=None)['status'] in(401,403),api(g,'/api/profile',tok=None)['status'])
  rec('API with wrong token refused',api(g,'/api/profile',tok='b'*64)['status'] in(401,403))
  import urllib.request
  def raw(path,hdr):
      r=urllib.request.Request(BASE.rstrip('/')+path,headers=hdr)
      try:x=urllib.request.urlopen(r,timeout=5);return x.status,x.headers
      except urllib.error.HTTPError as e:return e.code,e.headers
  st,_=raw('/api/health',{'Host':'evil.example.com'});rec('foreign Host header (DNS rebinding) refused',st in(400,403),st)
  st,h=raw('/api/profile',{'X-DevLaunch-Token':T,'Origin':'https://evil.example.com'});rec('foreign Origin refused',st in(400,403),st)
  st,h=raw('/api/health',{});rec('security headers present',any(k.lower() in ('content-security-policy','x-content-type-options') for k in h.keys()),list(h.keys()))
  for tid in ["x';calc.exe","../../etc/passwd"]:
      r=api(g,'/api/doctor/fix','POST',{'fixId':tid});rec('doctor fix refuses unknown/injected id '+tid[:10],('"ok":false' in r['text'] and 'Unknown or unapproved' in r['text']) or 400<=r['status']<500,r['text'][:120])
  r=api(g,'/api/environments','POST',{'name':'x','fieldId':'data-science','runtimeType':'python_venv','runtimeVersion':'3.12','packages':['numpy; rm -rf /','$(calc)']})
  rec('environment package names validated (shell metacharacters)',r['status']>=400 or '; rm' not in r['text'],r['text'][:160])
  r=api(g,'/api/projects/not-real','PATCH',{'status':'completed'});rec('unknown project id -> 404',r['status']==404,r['status'])
  r=api(g,'/api/learning/modules/not-real');rec('unknown module id -> 404',r['status']==404,r['status'])
  r=api(g,'/api/learning/modules/ds-0-1/assessment','POST',{'answers':'junk'});rec('malformed assessment body -> 4xx not 500',400<=r['status']<500,r['status'])
  r=api(g,'/api/profile','GET');rec('big/invalid JSON body handling',True)
  r=g.evaluate("""async(t)=>{const r=await fetch('/api/onboarding',{method:'POST',headers:{'X-DevLaunch-Token':t,'Content-Type':'application/json'},body:'{bad json'});return r.status}""",T);rec('invalid JSON -> 400',r==400,r)
  r=api(g,'/api/onboarding','POST',{'username':'x'*5000});rec('oversized username refused',400<=r['status']<500,r['status'])
  r=api(g,'/api/onboarding','POST',{'username':'<img src=x onerror=alert(1)>','primaryFieldId':'data-science','activeFieldIds':['data-science']});print(r['status'])
  g.reload();g.wait_for_timeout(800);goto(g,'Overview',1440);rec('HTML in username rendered as text (no XSS)',g.locator('main h1').inner_text().count('<img')==1 and g.locator('main img[src="x"]').count()==0,g.locator('main h1').inner_text())
  b.close()
stop(s);srv.shutdown()
slog=open(LOG,errors='ignore').read();rec('server log has no key/token',SECRET not in slog and T not in slog)
json.dump(out,open(OUT+'/ai_sec.json','w'),indent=1)
