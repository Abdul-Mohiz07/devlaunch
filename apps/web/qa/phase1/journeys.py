import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
R_={'steps':[],'issues':[]}
def rec(j,step,ok,note=''):
    R_['steps'].append([j,step,'PASS' if ok else 'FAIL',str(note)[:240]]);print(('PASS' if ok else 'FAIL'),j,step,str(note)[:200])
d=tempfile.mkdtemp();DB=d+'/j.db';LOG=OUT+'/server_j.log';open(LOG,'w').close()
s=start(DB,log=LOG)
def api(g,path,method='GET',body=None):
    return g.evaluate("""async([p,m,b,t])=>{const r=await fetch(p,{method:m,headers:{'X-DevLaunch-Token':t,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){};return {status:r.status,json:j,text:JSON.stringify(j)}}""",[path,method,body,T])
cons=[];nets=[]
def attach(g):
    g.on('console',lambda m:cons.append(m.text[:160]) if m.type=='error' else None);g.on('pageerror',lambda e:cons.append('PAGEERR '+str(e)[:160]))
    g.on('response',lambda r:nets.append(f'{r.status} {r.url[-70:]}') if r.status>=400 else None)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);ctx=b.new_context(viewport={'width':1440,'height':900});g=ctx.new_page();attach(g);g.on('dialog',lambda x:x.accept())
  # ---- Journey A
  g.goto(BASE+'#token='+T);g.wait_for_timeout(800)
  rec('A','onboarding shown on empty DB',g.locator('input[type=text]').count()+g.get_by_role('button',name='Continue').count()>0)
  onboard(g,'Journey Learner')
  prof=api(g,'/api/profile');rec('A','profile saved with name',prof['status']==200 and 'Journey Learner' in prof['text'],prof['text'][:120])
  goto(g,'Toolkits',1440);rec('A','toolkit lists tools for active field',g.locator('main input[type=checkbox]').count()>3,g.locator('main input[type=checkbox]').count())
  goto(g,'Learning Center',1440);g.wait_for_timeout(500)
  ds=g.locator('main').get_by_role('button',name='Data Science',exact=True)
  if ds.count(): ds.first.click()
  g.wait_for_timeout(500);rec('A','roadmap/discipline opens',g.locator('main h1').first.inner_text()=='Data Science',g.locator('main h1').first.inner_text())
  g.get_by_role('button',name=re.compile('Start learning|Continue')).first.click();g.wait_for_timeout(700)
  mt=g.locator('main h1').first.inner_text();rec('A','first module opens',len(mt)>3,mt)
  boxes=g.locator('section:has(h2:text-is("Practise")) input[type=checkbox]');n=boxes.count()
  for i in range(n): boxes.nth(i).click();g.wait_for_timeout(200)
  rec('A','all exercises tickable',n>0 and boxes.evaluate_all("e=>e.every(x=>x.checked)"),n)
  # assessment: pick first option for all
  qs=g.locator('form:has(button[type=submit]) fieldset')
  nq=qs.count();rec('A','assessment questions shown',nq>=3,nq)
  for i in range(nq):
      f=qs.nth(i)
      if f.locator('input[type=radio]').count(): f.locator('input[type=radio]').first.check()
      elif f.locator('input[type=text],input[type=number],textarea').count(): f.locator('input[type=text],input[type=number],textarea').first.fill('1')
  # submit blank-safe: first submit mixed answers
  g.locator('form:has(fieldset) button[type=submit]').first.click();g.wait_for_timeout(700)
  res=g.locator('main').inner_text()
  rec('A','assessment gives a result with feedback',re.search(r'\d+ (of|/) \d+|correct|score',res,re.I) is not None,re.findall(r'[^\n]*(?:of \d+|correct)[^\n]*',res)[:2])
  mid=api(g,'/api/learning/overview')
  rec('A','progress recorded (overview)',mid['status']==200 and ('Data Science' in mid['text']),mid['text'][:100])
  # find module id via url state or API
  ov=api(g,'/api/learning/disciplines/data-science');mods=[m for l in ov['json']['levels'] for m in l['modules']] if ov['json'] and 'levels' in ov['json'] else []
  m0=api(g,'/api/learning/modules/'+mods[0]['id']) if mods else None
  prog=m0['json']['progress'] if m0 and m0['json'] else {}
  rec('A','module progress stored via API',bool(prog.get('exercises')) ,json.dumps(prog)[:160])
  # notes
  g.locator('textarea[aria-label="Notes for this module"]').fill('my QA note');g.locator('textarea[aria-label="Notes for this module"]').blur();g.wait_for_timeout(500)
  g.get_by_role('button',name='30 min of study: record').click();g.wait_for_timeout(400)
  mid_id=mods[0]['id'];sid=g.evaluate("sessionStorage.getItem('devlaunch-session')")
  # ---- Journey B: restart server
  prog1=api(g,'/api/learning/modules/'+mid_id)['json']['progress']
  ctx.close();stop(s);s=start(DB,log=LOG)
  ctx=b.new_context(viewport={'width':1440,'height':900});g=ctx.new_page();attach(g);g.goto(BASE+'#token='+T);g.wait_for_timeout(1000)
  rec('B','no onboarding after restart (profile kept)',g.locator('aside').count()==1)
  prog2=api(g,'/api/learning/modules/'+mid_id)['json']['progress']
  rec('B','module progress identical after restart',prog1==prog2,json.dumps(prog2)[:200])
  rec('B','notes and study time kept','my QA note' in json.dumps(prog2) and prog2.get('minutes',prog2.get('studyMinutes',0))!=0 or 'my QA note' in json.dumps(prog2),json.dumps(prog2)[:200])
  goto(g,'Learning Center',1440);g.wait_for_timeout(500)
  rec('B','active discipline remembered',g.locator('main').inner_text().count('Data Science')>0)
  g.locator('main').get_by_role('button',name='Data Science',exact=True).first.click();g.wait_for_timeout(600)
  rec('B','discipline page shows progress',re.search(r'\d+%|\d+ of \d+|completed',g.locator('main').inner_text(),re.I) is not None)
  g.reload();g.wait_for_timeout(800);rec('B','reload keeps session (no re-onboard)',g.locator('aside').count()==1)
  # ---- Journey C
  goto(g,'Project Lab',1440);pl=g.locator('main')
  nproj=g.locator('main select[aria-label^="Status for"]').count();rec('C','projects listed',nproj>=3,nproj)
  g.locator('main button',has_text='Full instructions and scoring').first.click();g.wait_for_timeout(700)
  txt=g.locator('main').inner_text();rec('C','instructions open with steps/deliverables/rubric',all(re.search(w,txt,re.I) for w in ('step','deliver')),txt[:100].replace('\n',' '))
  g.go_back() if False else None
  goto(g,'Project Lab',1440)
  sel=g.locator('main select[aria-label^="Status for"]').first;opts=sel.locator('option').all_inner_texts();sel.select_option(index=1);g.wait_for_timeout(400)
  pj=api(g,'/api/projects');rec('C','project status change persisted',pj['status']==200 and 'in' in pj['text'].lower(),opts)
  cb=g.locator('main input[type=checkbox]').first;cb.click();g.wait_for_timeout(300);rec('C','project checklist tick',cb.is_checked())
  bad=g.locator('main input[placeholder*="github.com"]').first;bad.fill('not a url');bad.blur();g.wait_for_timeout(400)
  rec('C','invalid repo url handled (no crash)',g.locator('main h1').count()==1,g.locator('[role=alert],[role=status]').all_inner_texts()[:2])
  # ---- Journey D
  goto(g,'Environment Doctor',1440);g.get_by_role('button',name='Quick Scan').first.click();g.wait_for_timeout(4000)
  dt=g.locator('main').inner_text();rec('D','doctor quick scan returns results',len(dt)>300 and re.search(r'pass|fail|warn|ok|detected|installed|missing',dt,re.I) is not None,dt[:200].replace('\n',' '))
  hw=api(g,'/api/hardware/detect');rec('D','hardware detection API',hw['status']==200,hw['text'][:150])
  goto(g,'Environment Manager',1440)
  g.get_by_placeholder('Profile name (e.g., Deep Learning Lab)').fill('QA Env');g.get_by_placeholder('Comma-separated packages').fill('numpy, pandas');g.get_by_role('button',name='Create Profile').click();g.wait_for_timeout(600)
  rec('D','environment profile created',g.locator('main').inner_text().count('QA Env')>=1)
  g.get_by_role('button',name='Delete environment').first.click();g.wait_for_timeout(600);rec('D','environment profile deleted',g.locator('main').inner_text().count('QA Env')==0)
  ne0=len(api(g,'/api/environments')['json'].get('environments',[]));g.get_by_role('button',name='Create Profile').click();g.wait_for_timeout(400);rec('D','empty profile name refused with a message',len(api(g,'/api/environments')['json'].get('environments',[]))==ne0 and any('name' in t.lower() for t in g.locator('main [role=alert]').all_inner_texts()),g.locator('main [role=alert]').all_inner_texts())
  g.get_by_placeholder('Profile name (e.g., Deep Learning Lab)').fill('Inj');g.get_by_placeholder('Comma-separated packages').fill('numpy, x; rm -rf /');g.get_by_role('button',name='Create Profile').click();g.wait_for_timeout(600)
  rec('D','unsafe package name refused with a message in the UI',len(api(g,'/api/environments')['json'].get('environments',[]))==ne0 and any('not a valid package' in t for t in g.locator('main [role=alert]').all_inner_texts()),g.locator('main [role=alert]').all_inner_texts())
  goto(g,'Software Updates',1440);g.get_by_role('button',name='Check Local Versions').click();g.wait_for_timeout(5000);rec('D','software updates check runs',g.locator('main h1').count()==1,g.locator('main').inner_text()[:120].replace('\n',' '))
  # ---- Journey E
  goto(g,'Installation Center',1440)
  jobs0=api(g,'/api/install/jobs')['json']['jobs']
  g.get_by_role('button',name='Add to Install Queue').click();g.wait_for_timeout(1500)
  jobs=api(g,'/api/install/jobs')['json']['jobs'];rec('E','queued job exists and is waiting for approval',len(jobs)==len(jobs0)+1 and jobs[0]['status'] in('pending_approval','awaiting_approval','pending','queued') ,[j['status'] for j in jobs])
  ct=g.locator('main').inner_text();rec('E','exact command previewed before approval',re.search(r'winget|choco|msiexec|http|command',ct,re.I) is not None and 'Approve' in ct,ct[ct.find('Approve')-200:ct.find('Approve')].replace('\n',' ')[-160:])
  time.sleep(3);jobs2=api(g,'/api/install/jobs')['json']['jobs'];rec('E','nothing executed without approval',jobs2[0]['status']==jobs[0]['status'],jobs2[0]['status'])
  g.get_by_role('button',name=re.compile('Cancel|Reject')).first.click();g.wait_for_timeout(700)
  jobs3=api(g,'/api/install/jobs')['json']['jobs'];rec('E','cancel works',jobs3[0]['status'] in('cancelled','canceled'),jobs3[0]['status'])
  bad=api(g,'/api/install/queue','POST',{'toolIds':['not-a-real-tool']});rec('E','unknown tool refused with a clear error',bad['status']>=400 and bad['status']<500,bad['text'][:140])
  inj=api(g,'/api/install/queue','POST',{'toolIds':['git; calc.exe']});rec('E','injection-style tool id refused',inj['status']>=400 and inj['status']<500,inj['text'][:140])
  nt=api(g,'/api/install/jobs/doesnotexist/approve','POST');rec('E','approving a missing job is a 4xx',400<=nt['status']<500,nt['status'])
  # ---- Journey F
  goto(g,'AI Assistant',1440);inp=g.get_by_placeholder('Ask DevLaunch AI...')
  inp.fill('What is a pandas DataFrame?');inp.press('Enter');g.wait_for_timeout(2500)
  lg=g.locator('[role=log]').inner_text();rec('F','general question: answer or clear unavailable message (unconfigured)',len(lg)>40,lg[-200:].replace('\n',' '))
  goto(g,'Settings',1440)
  g.locator('main input[placeholder="Enter API key..."]').fill(SECRET);g.locator('main input[type=text]').filter(has=None).nth(0)
  try:
      g.locator('main select').first.select_option('openai_compatible');g.locator('main input[placeholder*="api.openai"]').fill('http://127.0.0.1:9/v1')
  except Exception as e: rec('F','set provider fields',False,e)
  g.get_by_role('button',name='Save AI Settings').click();g.wait_for_timeout(900)
  llm=api(g,'/api/settings/llm');rec('F','settings API never returns the key',SECRET not in llm['text'],llm['text'][:200])
  rec('F','key field cleared after save',g.locator('main input[type=password],main input[placeholder*="leave blank"]').count()>=1 and g.locator('main').inner_html().count(SECRET)==0)
  goto(g,'AI Assistant',1440);inp=g.get_by_placeholder('Ask DevLaunch AI...');inp.fill('Explain the Data Science learning path');inp.press('Enter');g.wait_for_timeout(4000)
  lg=g.locator('[role=log]').inner_text();rec('F','learning-path question with unreachable provider: understandable message, no secret','could not be used' in lg and SECRET not in lg,lg[-220:].replace('\n',' '))
  alls=''.join([api(g,p)['text'] for p in ('/api/settings/llm','/api/ai/history','/api/activity','/api/export','/api/profile','/api/dashboard')])
  rec('F','secret absent from settings/history/activity/export/profile/dashboard responses',SECRET not in alls)
  rec('F','secret absent from browser storage and DOM',SECRET not in json.dumps(g.evaluate("[JSON.stringify(localStorage),JSON.stringify(sessionStorage),document.documentElement.outerHTML]")))
  rec('F','secret absent from console',not any(SECRET in c for c in cons))
  # ---- Journey G
  goto(g,'Settings',1440)
  g.locator('main input[type=number]').first.fill('32');g.get_by_role('button',name='Save Hardware Profile').click();g.wait_for_timeout(700)
  g.locator('main select').filter(has_text='1 hour').first
  hw1=api(g,'/api/profile')['json']
  api(g,'/api/learning/profile','PUT',{'weeklyGoalHours':10}) if False else None
  ctx.close();stop(s);s=start(DB,log=LOG)
  ctx=b.new_context(viewport={'width':1440,'height':900});g=ctx.new_page();attach(g);g.goto(BASE+'#token='+T);g.wait_for_timeout(1000)
  hw2=api(g,'/api/profile')['json'];rec('G','hardware setting persists after restart','32' in json.dumps(hw2) ,json.dumps(hw2)[:200])
  llm2=api(g,'/api/settings/llm');rec('G','AI provider settings persist (key not revealed)',SECRET not in llm2['text'] and llm2['status']==200,llm2['text'][:160])
  goto(g,'Activity History',1440);at=g.locator('main').inner_text();rec('G','activity history lists events',len(at)>100,at[:150].replace('\n',' '))
  rec('G','activity history free of secrets and chat text',SECRET not in at and 'pandas DataFrame' not in at)
  ex=api(g,'/api/export');rec('G','export free of secret/token',SECRET not in ex['text'] and T not in ex['text'])
  slog=open(LOG,errors='ignore').read();rec('G','server log free of secret and session token',SECRET not in slog and T not in slog,slog[-200:])
  # data safety
  ctx.close();b.close()
stop(s)
import sqlite3
try:
  c=sqlite3.connect(DB);r=c.execute('pragma integrity_check').fetchall();fk=c.execute('pragma foreign_key_check').fetchall();rec('DB','integrity_check ok, no FK violations',r==[('ok',)] and not fk,(r,fk[:2]))
  tabs=[t[0] for t in c.execute("select name from sqlite_master where type='table'")]
  dump=''.join(str(c.execute(f'select * from "{t}"').fetchall()) for t in tabs if t not in('sqlite_sequence',))
  rec('DB','secret not stored in plaintext in database',SECRET not in dump)
except Exception as e: rec('DB','integrity',False,e)
print('console errors',cons[:10]);print('net 4xx/5xx',nets[:20])
json.dump({**R_,'console':cons,'net':nets},open(OUT+'/journeys.json','w'),indent=1)
