import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
AX=open(os.environ.get('AXE',R+'../node_modules/axe-core/axe.min.js')).read()
VPS=[(1920,1080),(1440,900),(1366,768),(1024,768),(768,1024),(390,844)]
d=tempfile.mkdtemp();DB=d+'/qa.db';os.makedirs(OUT+'/shots',exist_ok=True)
s=start(DB,log=OUT+'/server1.log');out={'rows':[],'console':{},'net':{}}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for scheme in ('dark','light'):
    c=b.new_context(viewport={'width':1440,'height':900},color_scheme=scheme);g=c.new_page()
    cur=['init']
    def con(m):
      if m.type in('error','warning'): out['console'].setdefault(cur[0],[]).append(m.type+': '+m.text[:200])
    g.on('console',con);g.on('pageerror',lambda e:out['console'].setdefault(cur[0],[]).append('PAGEERROR '+str(e)[:200]))
    g.on('response',lambda r:out['net'].setdefault(cur[0],[]).append(f'{r.status} {r.url[-80:]}') if r.status>=400 else None)
    g.on('requestfailed',lambda r:out['net'].setdefault(cur[0],[]).append('FAILED '+r.url[-80:]+' '+str(r.failure)))
    onboard(g)
    for vw,vh in VPS:
      g.set_viewport_size({'width':vw,'height':vh})
      for sn in SECS:
        cur[0]=f'{scheme} {vw} {sn}'
        try: goto(g,sn,vw)
        except Exception as e: out['rows'].append([cur[0],'UNREACHABLE',str(e)[:100]]);continue
        g.wait_for_timeout(300)
        m=g.evaluate("""()=>{const de=document.documentElement;const bad=[];document.querySelectorAll('main *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'){let p=e.parentElement,clipped=false;while(p&&p!==document.body){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'){clipped=true;break}p=p.parentElement}if(!clipped&&bad.length<3)bad.push(e.tagName+'.'+String(e.className).slice(0,40))}});return{h1:document.querySelectorAll('main h1').length,hscroll:de.scrollWidth-innerWidth,overflowEls:bad,title:(document.querySelector('main h1')||{}).innerText||'',hasMain:!!document.querySelector('main'),imgsBroken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).length,mainText:document.querySelector('main').innerText.length}}""")
        g.evaluate(AX);v=g.evaluate("axe.run().then(r=>r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(' ').slice(0,80)]))")
        out['rows'].append([cur[0],m,v])
        if (vw,sn) in ((390,'Installation Center'),(1024,'Learning Center'),(1920,'Overview'),(768,'Settings'),(390,'Toolkits')) and scheme=='dark': g.screenshot(path=OUT+f'/shots/{vw}_{sn.replace(" ","_")}.png')
    c.close()
  b.close()
stop(s)
json.dump(out,open(OUT+'/sweep.json','w'),indent=1)
bad=[r for r in out['rows'] if r[1]=='UNREACHABLE' or (isinstance(r[1],dict) and (r[1]['hscroll']>0 or r[1]['overflowEls'] or r[1]['h1']!=1 or r[1]['imgsBroken'] or not r[1]['hasMain'])) or r[2]]
print('rows',len(out['rows']),'problems',len(bad))
for r in bad[:60]: print(json.dumps(r)[:330])
print('console',{k:v[:2] for k,v in list(out['console'].items())[:15]});print('net',{k:v[:2] for k,v in list(out['net'].items())[:15]})
