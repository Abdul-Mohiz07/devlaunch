import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import sqlite3,signal,shutil,urllib.request
out=[]
def rec(n,ok,note=''):out.append((n,ok,str(note)[:260]));print('PASS' if ok else 'FAIL',n,str(note)[:240])
def call(path,method='GET',body=None):
    r=urllib.request.Request(BASE.rstrip('/')+path,method=method,headers={'X-DevLaunch-Token':T,'Content-Type':'application/json'},data=json.dumps(body).encode() if body is not None else None)
    try:
        x=urllib.request.urlopen(r,timeout=10);return x.status,json.loads(x.read() or b'null')
    except urllib.error.HTTPError as e:
        try:return e.code,json.loads(e.read())
        except Exception:return e.code,None
    except Exception as e:return 0,str(e)
d=tempfile.mkdtemp();DB=d+'/s.db'
s=start(DB);st,_=call('/api/onboarding','POST',{'username':'Safe','primaryFieldId':'data-science','hardware':{'ramGb':16}});rec('onboard on disposable db',st==200,st)
st,m=call('/api/learning/disciplines/data-science');mid=m['levels'][0]['modules'][0]['id']
call('/api/learning/modules/'+mid,'PATCH',{'notes':'keep me'})
# interrupted: hammer writes then SIGKILL
import threading
stopf=[False]
def hammer():
    i=0
    while not stopf[0]:
        call('/api/learning/modules/'+mid+'/study','POST',{'minutes':15});i+=1
t=threading.Thread(target=hammer);t.start();time.sleep(1.5);s.send_signal(signal.SIGKILL);stopf[0]=True;t.join();s.wait()
c=sqlite3.connect(DB);rec('SIGKILL during writes: integrity_check ok',c.execute('pragma integrity_check').fetchall()==[('ok',)]);c.close()
s=start(DB);st,m2=call('/api/learning/modules/'+mid);rec('restart after kill: progress and notes intact',st==200 and m2['progress']['notes']=='keep me',m2['progress'] if st==200 else st)
# backup/restore/delete
st,bk=call('/api/backups/create','POST');rec('backup creates',st in(200,201),bk)
st,l=call('/api/backups');print(str(l)[:200])
call('/api/learning/modules/'+mid,'PATCH',{'notes':'changed after backup'})
bid=(bk or {}).get('filename')
st,r=call('/api/backups/restore','POST',{'filename':bid});print('restore',st,str(r)[:160])
st,m3=call('/api/learning/modules/'+mid);rec('restore returns notes to the backed-up state',st==200 and m3['progress']['notes']=='keep me',m3['progress']['notes'] if st==200 else st)
st,r=call('/api/backups/restore','POST',{'filename':'../../etc/passwd'});rec('restore refuses path traversal',st in(400,404),(st,str(r)[:100]))
stop(s)
# corrupt database file must not be silently replaced
cd=tempfile.mkdtemp();CB=cd+'/devlaunch.db';open(CB,'wb').write(b'this is not a sqlite database'*50)
orig=open(CB,'rb').read();lg=cd+'/log'
p=start(CB,log=lg);time.sleep(1);alive=p.poll() is None
st,_=call('/api/health');rec('corrupt database: server does not report healthy',not(alive and st==200),(alive,st))
rec('corrupt database file left untouched (not wiped)',open(CB,'rb').read()==orig)
msg=open(lg,errors='ignore').read();rec('corrupt database: a readable error is logged',len(msg)>20,msg[-200:].replace('\n',' '))
try:stop(p)
except Exception:pass
# unwritable folder
ud=tempfile.mkdtemp();os.chmod(ud,0o500)
p=start(ud+'/x/devlaunch.db',log=ud+'_log');time.sleep(1);st,_=call('/api/health');rec('unwritable data folder: no false "healthy"',not(p.poll() is None and False) and (p.poll() is not None or st!=200) or os.geteuid()==0,'running as root' if os.geteuid()==0 else (p.poll(),st))
try:stop(p)
except Exception:pass
json.dump(out,open(OUT+'/data_safety.json','w'),indent=1)
