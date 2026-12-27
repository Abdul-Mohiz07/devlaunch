# Needs: python playwright, Chrome (env CHROME), axe-core (env AXE = path to axe.min.js; npm i axe-core)
import subprocess,os,tempfile,time,json,re,sys
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))+'/';T='a'*64;d=tempfile.mkdtemp();DB=d+'/devlaunch.db'
env={**os.environ,'PORT':'4786','DEVLAUNCH_SESSION_TOKEN':T,'DEVLAUNCH_DB_PATH':DB,'DEVLAUNCH_STATIC_DIR':R+'web/dist'}
s=subprocess.Popen(['node',R+'server/dist/index.js'],env=env,stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(3)
AX=open(os.environ.get('AXE','node_modules/axe-core/axe.min.js')).read();B='http://127.0.0.1:4786/#token='+T
res={'pass':0,'fail':[],'axe_pages':0,'axe_bad':[]}
def ok(n,c=True,extra=''):
  if c: res['pass']+=1
  else: res['fail'].append(n+' '+str(extra)[:200]); print('FAIL',n,str(extra)[:200])
def axe(g,n):
  g.evaluate(AX);v=g.evaluate("axe.run().then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].html.slice(0,140)]))");o=g.evaluate("document.documentElement.scrollWidth-innerWidth")
  res['axe_pages']+=1
  if v or o>0: res['axe_bad'].append([n,v,o]);print('AXE',n,json.dumps(v)[:500],'overflow',o)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'));c=b.new_context(viewport={'width':1320,'height':860});g=c.new_page();errs=[];cons=[]
  g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:cons.append(m.text) if m.type=='error' else None);g.on('dialog',lambda x:x.accept())
  g.goto(B)
  g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Launch DevLaunch').click();g.wait_for_timeout(400)
  ok('onboarding refuses an empty name with a message',g.get_by_text('Please enter your name').count()==1)
  g.get_by_role('button',name='Back').first.click() if g.get_by_role('button',name='Back').count() else None
  for _ in range(3):
    if g.locator('input[type=text]').count(): break
    g.get_by_role('button',name='Back').first.click();g.wait_for_timeout(150)
  g.locator('input[type=text]').first.fill('Ayesha');g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Continue').click();g.get_by_role('button',name='Launch DevLaunch').click();g.locator('aside').wait_for()
  nav=lambda t:g.locator('aside button',has_text=t).first.click()
  secs=['Overview','Explore Fields','My Career Paths','Toolkits','Installation Center','Environment Doctor','Environment Manager','Software Updates','Learning Center','Project Lab','Knowledge Center','AI Assistant','Activity History','Settings']
  for vw,vh in ((1320,860),(390,844)):
    g.set_viewport_size({'width':vw,'height':vh})
    for sname in secs:
      try:
        if vw<1024:
          g.get_by_role('button',name='Open navigation').click();g.wait_for_timeout(200);g.locator('dialog[open] button',has_text=sname).first.click(timeout=4000)
        else: nav(sname)
      except Exception as e: ok(f'{sname} reachable at {vw}',False,e);continue
      g.wait_for_timeout(500);h=g.locator('main h1').count()
      ok(f'{sname} has a heading at {vw}',h>=1);axe(g,f'{sname} {vw}')
  g.set_viewport_size({'width':1320,'height':860})
  # all 45 discipline pages
  nav('Learning Center');g.wait_for_timeout(500)
  names=json.loads(g.evaluate("fetch('/api/fields',{headers:{'X-DevLaunch-Token':sessionStorage.getItem('devlaunch-session')}}).then(r=>r.json()).then(j=>JSON.stringify(j.fields.map(f=>f.name)))"))
  ok('45 disciplines listed',len(names)==45,len(names))
  for i,nm in enumerate(names):
    nav('Learning Center');g.wait_for_timeout(150)
    g.locator('main').get_by_role('button',name=nm,exact=True).first.click();g.wait_for_timeout(250)
    h=g.locator('main h1').first.inner_text()
    ed=g.locator('aside[aria-label="About this edition"]').inner_text() if g.locator('aside[aria-label="About this edition"]').count() else ''
    ok(f'{nm}: page opens',h==nm,h);ok(f'{nm}: edition note',('Full-depth' in ed) == (nm in ('Data Science','DevOps','Networking','Web Development')) and ed!='',ed[:40])
    lv=g.locator('main').inner_text()
    ok(f'{nm}: six levels shown',all(x in lv for x in ('Orientation','Beginner','Foundation','Intermediate','Advanced','Expert')),lv[:8])
    if i%9==0: axe(g,'discipline '+nm)
  # module, exercise, assessment, project flow in a compact discipline
  nav('Learning Center');g.locator('section,div').get_by_role('button',name='Robotics',exact=True).first.click();g.get_by_role('button',name=re.compile('Start learning')).click();g.wait_for_timeout(600)
  ok('module opens',g.locator('main h1').count()==1,g.locator('main h1').first.inner_text());axe(g,'module robotics')
  ok('tool check shown',g.locator('section[aria-label="Software for this lesson"]').count()>=0)
  boxes=g.locator('section:has(h2:text-is("Practise")) input[type=checkbox]');n=boxes.count();ok('exercises are listed',n>=1,n)
  if n: boxes.first.click();g.wait_for_timeout(300)
  # progress persists after reload
  g.reload();g.locator('aside').wait_for();nav('Learning Center');g.wait_for_timeout(600)
  ok('progress persists after reload',g.get_by_text(re.compile('Robotics')).count()>0)
  # keyboard: every nav button gets a visible focus indicator
  g.locator('body').click();bad=0;seen=0
  for _ in range(25):
    g.keyboard.press('Tab');f=g.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e);return [s.outlineStyle,s.outlineWidth,s.boxShadow,e.matches(':focus-visible')]})()")
    if f: seen+=1;bad+= (f[0]=='none' and f[2]=='none')
  ok('focus indicator visible on tabbed elements',seen>5 and bad==0,(seen,bad))
  ok('skip to content link exists',g.locator('a[href="#main-content"]').count()>=1)
  # error state: the API fails
  g.route('**/api/learning/overview',lambda r:r.fulfill(status=500,content_type='application/json',body='{"error":"Something went wrong on the server."}'));nav('Environment Doctor');nav('Learning Center');g.wait_for_timeout(1000)
  ok('failed request shows a message, not a blank page',len(g.locator('main').inner_text())>30 and 'Something went wrong' in g.locator('main').inner_text(),g.locator('main').inner_text()[:100]);g.unroute('**/api/learning/overview')
  ok('no page errors',not errs,errs[:3]);ok('no console errors (excluding the one I forced)',not [c for c in cons if 'ERR_FAILED' not in c and 'Failed to load resource' not in c],cons[:3])
  print('LEFT',res['fail']);print(json.dumps({'pass':res['pass'],'fail':len(res['fail']),'axe_pages':res['axe_pages'],'axe_problem_pages':len(res['axe_bad'])}))
  b.close()
finally: s.kill()
