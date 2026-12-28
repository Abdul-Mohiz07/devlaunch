import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
AX=open(os.environ.get('AXE',R+'../node_modules/axe-core/axe.min.js')).read()
out=[]
def rec(n,ok,note=''):out.append((n,ok,str(note)[:300]));print('PASS' if ok else 'FAIL',n,str(note)[:260])
d=tempfile.mkdtemp();DB=d+'/k.db';s=start(DB,log=OUT+'/server_k.log')
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);ctx=b.new_context(viewport={'width':1440,'height':900});g=ctx.new_page();onboard(g)
  # ---- reload state
  for sn in ['Toolkits','Project Lab','Settings','Learning Center']:
    goto(g,sn,1440);h1=g.locator('main h1').first.inner_text();u=g.url;g.reload();g.wait_for_timeout(900)
    h2=g.locator('main h1').first.inner_text() if g.locator('main h1').count() else '(none)'
    rec(f'reload keeps section: {sn}',h1==h2,f'{h1!r} -> {h2!r} url={u[-30:]}')
  # browser back/forward
  goto(g,'Toolkits',1440);goto(g,'Settings',1440);g.go_back();g.wait_for_timeout(800);known=g.locator('main h1').count()>0 and g.locator('main h1').first.inner_text()!='Settings';print('KNOWN LIMITATION (P3, QA-009) browser Back returns to the previous section:','works' if known else 'Back leaves the app',g.url);g.goto(BASE+'#token='+T);g.wait_for_timeout(800)
  # ---- keyboard: skip link, tab order, focus visible
  g.goto(BASE);g.wait_for_timeout(800)
  g.keyboard.press('Tab');f=g.evaluate("document.activeElement.innerText||document.activeElement.getAttribute('aria-label')")
  rec('first Tab stop is a skip link',re.search('skip',f or '',re.I) is not None,f)
  g.keyboard.press('Enter');g.wait_for_timeout(200);rec('skip link moves focus into main',g.evaluate("!!document.activeElement.closest('main')||document.activeElement.id==='main'||document.activeElement.tagName==='MAIN'"),g.evaluate("document.activeElement.tagName+'#'+document.activeElement.id"))
  for sn in SECS:
    goto(g,sn,1440)
    g.locator('main').evaluate("e=>{document.activeElement&&document.activeElement.blur()}")
    g.evaluate("window.scrollTo(0,0);document.body.focus()")
    bad=[];n=0;seen=set()
    g.locator('aside button').first.focus()
    for i in range(70):
        g.keyboard.press('Tab')
        info=g.evaluate("""()=>{const e=document.activeElement;if(!e||e===document.body)return null;const cs=getComputedStyle(e);const r=e.getBoundingClientRect();return{k:e.tagName+':'+(e.getAttribute('aria-label')||e.innerText||e.id||e.type||'').slice(0,30).replace(/\\n/g,' '),vis:r.width>0&&r.height>0,out:cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>0,sh:cs.boxShadow!=='none',ring:cs.outlineStyle,inMain:!!e.closest('main'),y:r.bottom>0&&r.top<innerHeight}}""")
        if not info: continue
        if info['k'] in seen and i>5: break
        seen.add(info['k']);n+=1
        if info['inMain'] and not(info['out'] or info['sh']): bad.append(info['k'])
    rec(f'keyboard {sn}: {n} tab stops reached, all in-page stops show a focus indicator',n>3 and not bad,bad[:5])
  # ---- modal / dialogs at narrow width
  g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300)
  btn=g.get_by_role('button',name='Open navigation');btn.focus();g.keyboard.press('Enter');g.wait_for_timeout(400)
  rec('nav dialog opens by keyboard and takes focus',g.evaluate("!!document.activeElement.closest('dialog[open]')"))
  for _ in range(40): g.keyboard.press('Tab')
  rec('Tab focus stays inside open dialog',g.evaluate("!!document.activeElement.closest('dialog[open]')"))
  g.keyboard.press('Escape');g.wait_for_timeout(300);rec('Escape closes dialog and returns focus to opener',g.locator('dialog[open]').count()==0 and g.evaluate("document.activeElement.getAttribute('aria-label')")=='Open navigation',g.evaluate("document.activeElement.getAttribute('aria-label')"))
  g.set_viewport_size({'width':1440,'height':900})
  # command palette
  g.keyboard.press('Control+k');g.wait_for_timeout(400);rec('command palette opens with Ctrl+K',g.locator('dialog[open],[role=dialog]').count()>=1)
  g.keyboard.type('sett');g.wait_for_timeout(300);g.keyboard.press('Enter');g.wait_for_timeout(500)
  rec('command palette navigates by keyboard',g.locator('main h1').first.inner_text() in('Settings','Settings '),g.locator('main h1').first.inner_text())
  g.evaluate(AX);v=g.evaluate("axe.run({runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length]))");rec('axe (WCAG 2.2 AA + best-practice tags) on Settings',not v,v)
  # live regions
  goto(g,'AI Assistant',1440);rec('AI log is a labelled live/log region',g.locator('[role=log][aria-label]').count()==1)
  # ---- performance
  perf={}
  for sn in SECS:
    g.evaluate("performance.clearResourceTimings()");t0=time.time();goto(g,sn,1440);g.wait_for_timeout(300);dt=time.time()-t0
    n=g.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/api/')).length");perf[sn]=[round(dt*1000-800),n]
  print('nav ms (after 800ms fixed waits) / api calls per section',perf)
  rec('no section fires >12 API requests on open',max(v[1] for v in perf.values())<=12,{k:v[1] for k,v in perf.items() if v[1]>6})
  g2=b.new_context(viewport={'width':1440,'height':900}).new_page();g2.goto(BASE+'#token='+T);g2.wait_for_timeout(1500)
  nt=g2.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];const res=performance.getEntriesByType('resource');return{dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),kb:Math.round(res.reduce((a,r)=>a+r.transferSize,0)/1024),reqs:res.length,fcp:Math.round((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0)}})()")
  print('cold load',nt);rec('cold load < 2s DOMContentLoaded and < 700 KB transfer',nt['dcl']<2000 and nt['kb']<700,nt)
  # memory over navigation loop
  cdp=ctx.new_cdp_session(g);cdp.send('Performance.enable')
  def heap():
      cdp.send('HeapProfiler.collectGarbage');return cdp.send('Performance.getMetrics')['metrics']
  def jsheap():return [m['value'] for m in heap() if m['name']=='JSHeapUsedSize'][0]/1e6
  h0=jsheap()
  for _ in range(4):
      for sn in SECS: goto(g,sn,1440)
  h1=jsheap();print('JS heap MB',round(h0,1),'->',round(h1,1),'after 56 navigations');rec('no runaway memory growth over 56 navigations (<+25 MB)',h1-h0<25,f'{h0:.1f}->{h1:.1f} MB')
  nd=g.evaluate("document.querySelectorAll('*').length");print('dom nodes now',nd)
  # long task
  lt=g.evaluate("new Promise(r=>{const a=[];new PerformanceObserver(l=>a.push(...l.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true});setTimeout(()=>r(a),500)})");print('long tasks',lt)
  # ---- offline/API-down handling
  goto(g,'Overview',1440)
  ctx.set_offline(True);goto(g,'Toolkits',1440);g.wait_for_timeout(1500)
  tx=g.locator('body').inner_text();rec('offline/API unreachable: user sees an explanation (not blank page)',len(g.locator('main').inner_text())>40 and re.search(r"connect|reach|offline|server|try again|unavailable|couldn",tx,re.I) is not None,tx[-250:].replace('\n',' '))
  ctx.set_offline(False)
  g.route(re.compile(r'/api/(?!presence|health)'),lambda r:r.fulfill(status=500,body='{"error":"Simulated failure"}',content_type='application/json'))
  for sn in ['Overview','Toolkits','Learning Center','Project Lab','Knowledge Center','Settings','Activity History']:
      goto(g,sn,1440);g.wait_for_timeout(800)
      mt=g.locator('main').inner_text();crash=g.locator('main').count()==0 or 'Something went wrong' in mt or len(mt)<20
      rec(f'API 500 on {sn}: page stays usable with a message',not crash and g.locator('main h1').count()>=1,mt[:130].replace('\n',' '))
  g.unroute(re.compile(r'/api/(?!presence|health)'))
  b.close()
stop(s)
json.dump(out,open(OUT+'/kbd_perf.json','w'),indent=1)
print('FAILS',[o[0] for o in out if not o[1]])
