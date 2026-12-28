# Phase 1 QA helpers. Needs: python playwright, Chrome (env CHROME), axe-core (env AXE), built apps (npm run build).
# Everything runs against a throwaway database in a temp folder. Output goes to env QA_OUT (default: a temp folder).
import subprocess,os,tempfile,time,json,re,sys,signal
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'))+'/';T='a'*64;PORT='4790';BASE=f'http://127.0.0.1:{PORT}/'
OUT=os.environ.get('QA_OUT') or tempfile.mkdtemp(prefix='devlaunch-qa-')
os.makedirs(OUT,exist_ok=True)
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
SECRET='sk-QA-TEST-SECRET-9f8e7d6c5b4a'
def start(db,extra=None,log=None):
    env={**os.environ,'PORT':PORT,'DEVLAUNCH_SESSION_TOKEN':T,'DEVLAUNCH_DB_PATH':db,'DEVLAUNCH_STATIC_DIR':R+'web/dist',**(extra or {})}
    f=open(log,'ab') if log else subprocess.DEVNULL
    p=subprocess.Popen(['node',R+'server/dist/index.js'],env=env,stdout=f,stderr=f);time.sleep(2.5);return p
def stop(p):
    p.terminate()
    try:p.wait(5)
    except Exception:p.kill()
SECS=['Overview','Explore Fields','My Career Paths','Toolkits','Installation Center','Environment Doctor','Environment Manager','Software Updates','Learning Center','Project Lab','Knowledge Center','AI Assistant','Activity History','Settings']
def onboard(g,name='QA Tester'):
    g.goto(BASE+'#token='+T);g.wait_for_timeout(800)
    if g.locator('aside').count()==0:
        for _ in range(3):
            if g.locator('input[type=text]').count(): break
            g.get_by_role('button',name='Continue').click();g.wait_for_timeout(150)
        g.locator('input[type=text]').first.fill(name)
        for _ in range(4):
            if g.get_by_role('button',name='Launch DevLaunch').count(): break
            g.get_by_role('button',name='Continue').click();g.wait_for_timeout(150)
        g.get_by_role('button',name='Launch DevLaunch').click();g.locator('aside').wait_for()
def goto(g,sname,vw):
    if vw<1024:
        g.get_by_role('button',name='Open navigation').click();g.wait_for_timeout(200);g.locator('dialog[open] button',has_text=sname).first.click(timeout=4000)
    else: g.locator('aside button',has_text=sname).first.click(timeout=4000)
    g.wait_for_timeout(500)
