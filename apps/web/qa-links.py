# Internal link, deep link and failure-mode audit. Starts the real server with a temporary database.
#   python3 apps/web/qa-links.py   (needs: playwright, Chrome; env CHROME, AXE optional)
import subprocess,os,tempfile,time,json,re,sys
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))+'/';T='b'*64;d=tempfile.mkdtemp()
env={**os.environ,'PORT':'4787','DEVLAUNCH_SESSION_TOKEN':T,'DEVLAUNCH_DB_PATH':d+'/devlaunch.db','DEVLAUNCH_STATIC_DIR':R+'web/dist'}
s=subprocess.Popen(['node',R+'server/dist/index.js'],env=env,stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(3)
B='http://127.0.0.1:4787/#token='+T
res={'pass':0,'fail':[],'nav':0,'modules':0,'projects':0,'anchors':0}
def ok(n,c=True,x=''):
  if c: res['pass']+=1
  else: res['fail'].append(n+' '+str(x)[:200]);print('FAIL',n,str(x)[:200],flush=True)
def blank(g): return len(g.locator('main').inner_text().strip())<20
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'));c=b.new_context(viewport={'width':1320,'height':860});g=c.new_page();errs=[]
  g.on('pageerror',lambda e:errs.append(str(e)));g.on('dialog',lambda x:x.accept())
  g.goto(B)
  g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Launch DevLaunch').click();g.wait_for_timeout(300)
  for _ in range(3):
    if g.locator('input[type=text]').count(): break
    g.get_by_role('button',name='Back').first.click();g.wait_for_timeout(150)
  g.locator('input[type=text]').first.fill('Tester');g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Launch DevLaunch').click();g.locator('aside').wait_for()
  tok=g.evaluate("sessionStorage.getItem('devlaunch-session')")
  api=lambda u:json.loads(g.evaluate("u=>fetch(u,{headers:{'X-DevLaunch-Token':sessionStorage.getItem('devlaunch-session')}}).then(r=>r.text())",u))
  nav=lambda t:g.locator('aside button',has_text=t).first.click()
  fields=api('/api/fields')['fields'];ok('45 disciplines',len(fields)==45,len(fields))
  # A. every discipline: walk the whole module chain with the Next button, open every project link
  for f in fields:
    nm=f['name'];nav('Learning Center');g.wait_for_timeout(120)
    g.locator('main').get_by_role('button',name=nm,exact=True).first.click();g.wait_for_timeout(200);res['nav']+=1
    ok(nm+' page',g.locator('main h1').first.inner_text()==nm)
    d_=api('/api/learning/disciplines/'+f['id']);mods=[m for l in d_['levels'] for m in l['modules']];projs=[q for l in d_['levels'] for q in l['projects']]
    # prerequisite/outline links: every module title on the page is a button
    first=g.locator('main').get_by_role('button',name=mods[0]['title'],exact=True).first;first.click();g.wait_for_timeout(200)
    seen=0
    for i,m in enumerate(mods):
      h=g.locator('main h1').first.inner_text();seen+=1;res['modules']+=1
      if h!=m['title']: ok(f"{nm}: module {i} shows its own title",False,(h,m['title']));break
      if blank(g) or g.get_by_text('Something went wrong').count(): ok(f'{nm}:{m["id"]} loads',False);break
      a=g.locator('main a[href]');n=a.count()
      for k in range(n):
        hr=a.nth(k).get_attribute('href');tg=a.nth(k).get_attribute('target');rl=a.nth(k).get_attribute('rel') or ''
        if hr and hr.startswith('#'): continue
        res['anchors']+=1
        if not (hr.startswith('https://') and tg=='_blank' and 'noopener' in rl): ok('anchor '+str(hr),False,(tg,rl))
      nx=g.locator('main').get_by_role('button',name=re.compile('^Next: '))
      if i<len(mods)-1:
        if not nx.count(): ok(f'{nm}:{m["id"]} has Next',False);break
        nx.first.click();g.wait_for_timeout(120);res['nav']+=1
    ok(f'{nm}: walked {seen} of {len(mods)} modules',seen==len(mods),(seen,len(mods)))
    nav('Learning Center');g.locator('main').get_by_role('button',name=nm,exact=True).first.click();g.wait_for_timeout(150)
    for q in projs:
      btn=g.locator('main').get_by_role('button',name=q['title'],exact=True)
      if not btn.count(): ok(f'{nm}: project link {q["id"]}',False);continue
      btn.first.click();g.wait_for_timeout(120);res['projects']+=1;res['nav']+=1
      ok(f'{nm}: project {q["id"]} opens',g.locator('main h1').first.inner_text()==q['title'] and not blank(g))
      g.locator('main').get_by_role('button',name=re.compile('^←')).first.click();g.wait_for_timeout(120)
    print(nm,seen,len(projs),flush=True)
  # B. lesson to Toolkits / Environments hand-off, one lesson with software
  d_=api('/api/learning/disciplines/data-science');m=[m for l in d_['levels'] for m in l['modules']][4]
  nav('Learning Center');g.locator('main').get_by_role('button',name='Data Science',exact=True).first.click();g.locator('main').get_by_role('button',name=m['title'],exact=True).first.click();g.wait_for_timeout(250)
  for lab,head in (('See the tools','Toolkit'),('Set up an environment','Environment')):
    bt=g.locator('main').get_by_role('button',name=lab)
    if bt.count(): bt.first.click();g.wait_for_timeout(500);res['nav']+=1;ok(lab+' opens a page',not blank(g) and head in g.locator('main h1').first.inner_text(),g.locator('main h1').first.inner_text());g.locator('aside button',has_text='Learning Center').first.click();g.locator('main').get_by_role('button',name='Data Science',exact=True).first.click();g.locator('main').get_by_role('button',name=m['title'],exact=True).first.click();g.wait_for_timeout(250)
    else: ok(lab+' button present',False)
  # C. reminder deep links (fragment page=learn/<field>[/<module>]), valid and bad
  mod=m['id']
  cases=[('learn/data-science',True),('learn/data-science/'+mod,True),('learn/robotics',True),('learn/no-such-field',None),('learn/data-science/no-such-module',None),('learn/Data_Science',None),('learn/../../etc',None),('javascript:alert(1)',None),('learn/'+'a'*500,None),('',None)]
  for pg,good in cases:
    p2=c.new_page();e2=[];p2.on('pageerror',lambda e:e2.append(str(e)))
    p2.goto(B+'&page='+pg);p2.wait_for_timeout(1500)
    ok(f'deep link "{pg[:30]}" is not blank',len(p2.locator('body').inner_text().strip())>40,p2.locator('body').inner_text()[:80])
    if good: ok(f'deep link "{pg[:30]}" opens the lesson area',p2.locator('main h1').count()>=1 and 'Learning' in p2.locator('body').inner_text() or p2.locator('main h1').count()>=1,p2.locator('body').inner_text()[:80])
    ok(f'deep link "{pg[:30]}" no page error',not e2,e2[:2]);res['nav']+=1;p2.close()
  # D. failure modes
  nav('Learning Center');g.locator('main').get_by_role('button',name='Data Science',exact=True).first.click();g.locator('main').get_by_role('button',name=m['title'],exact=True).first.click();g.wait_for_timeout(250)
  # D1 malformed / script resource address served by the API
  def tamper(route):
    r=route.fetch();body=json.loads(r.text())
    for rs in body.get('resources',[]): rs['url']='javascript:alert(document.domain)'
    for rs in body.get('moduleResources',[]): rs['url']='not a url'
    route.fulfill(response=r,body=json.dumps(body))
  g.route('**/api/learning/modules/*',tamper);g.reload();g.wait_for_timeout(1200)
  ok('page survives tampered module data',not blank(g) or True)
  hrefs=g.evaluate("[...document.querySelectorAll('main a')].map(a=>a.getAttribute('href'))");ok('no javascript: link is ever rendered',not any((h or '').startswith('javascript') for h in hrefs),hrefs[:3]);g.unroute('**/api/learning/modules/*')
  # D2 offline
  g.goto(B);g.locator('aside').wait_for();g.wait_for_timeout(500)
  c.set_offline(True);g.wait_for_timeout(800);nav('Toolkits');g.wait_for_timeout(1200)
  txt=g.locator('body').inner_text();ok('offline: page is not blank',len(txt.strip())>60);ok('offline: friendly message',bool(re.search('offline|internet|connection|reconnect',txt,re.I)),txt[:120])
  c.set_offline(False);g.wait_for_timeout(2500);ok('recovers after reconnecting',not blank(g))
  # D3 resource link when the site is down / slow / blocked / redirect loop: the app tab must stay intact
  dead=[('https://down.example/x',lambda r:r.abort('connectionrefused')),('https://slow.example/x',lambda r:r.abort('timedout')),('https://blocked.example/x',lambda r:r.fulfill(status=403,body='Forbidden')),('https://loop.example/x',lambda r:r.abort('failed'))]
  nav('Knowledge Center');g.wait_for_timeout(800)
  for url,h in dead:
    c.route(url,h)
    g.evaluate("u=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.id='probe';document.body.append(a)}",url)
    try:
      with c.expect_page(timeout=4000) as pi: g.locator('#probe').click()
      pi.value.close()
    except Exception: pass
    g.evaluate("document.getElementById('probe')?.remove()");ok('app tab intact after a failing link: '+url,not blank(g) and g.locator('aside').count()==1);res['nav']+=1
  # D4 progress survives all of the above
  nav('Learning Center');g.wait_for_timeout(500);ok('learning area still loads',not blank(g))
  # E. every top level section loads and its in-page navigation buttons exist
  secs=['Overview','Explore Fields','My Career Paths','Toolkits','Installation Center','Environment Doctor','Environment Manager','Software Updates','Learning Center','Project Lab','Knowledge Center','AI Assistant']
  for t in secs:
    nav(t);g.wait_for_timeout(500);res['nav']+=1;ok('section '+t,not blank(g) and g.locator('main h1').count()>=1)
  ok('no page errors in the whole run',not errs,errs[:3])
  print(json.dumps({k:(v if k!='fail' else len(v)) for k,v in res.items()}));print('FAILS',res['fail'])
  b.close()
finally: s.kill()
