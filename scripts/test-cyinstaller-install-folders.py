"""Exercise actual CyInstaller setups in isolated default/custom locations and retain existing installations and user data."""
import argparse,hashlib,json,os,shutil,subprocess,time,urllib.request
from pathlib import Path

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 for key in ['release','baseline','work']:parser.add_argument('--'+key,type=Path,required=True)
 a=parser.parse_args();release=a.release.resolve();baseline=a.baseline.resolve();work=a.work.resolve()
 assert not work.exists() or not any(work.iterdir()),'Use a new empty work directory'
 work.mkdir(parents=True,exist_ok=True);windows=os.name=='nt';platform='win-x64' if windows else 'linux-x64';suffix='.exe' if windows else ''
 metadata=json.loads((release/'update.json').read_text());old=json.loads((baseline/'update.json').read_text())
 manifest=json.loads((release/'cyinstaller.json').read_text());assert manifest['app']['name']=='CyAnnota' and manifest['install']['allow_custom_dir']
 assert manifest['install']['default_dir']=={'user':'{programs}/CyAnnota','machine':'{programfiles}/CyAnnota'}
 for directory,info in [(release,metadata),(baseline,old)]:
  for asset in info['assets'][platform].values():
   file=directory/asset['file'];h=hashlib.sha256()
   with file.open('rb') as stream:
    for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
   assert h.hexdigest()==asset['sha256'],file.name
 source=work/'releases/MrMybal/CyAnnota'
 for directory,info in [(release,metadata),(baseline,old)]:
  target=source/('v'+info['version']);target.mkdir(parents=True)
  for file in directory.iterdir():
   if not file.is_file():continue
   try:os.link(file,target/file.name)
   except OSError:shutil.copy2(file,target/file.name)
 checks=[]
 def mark(text):
  checks.append(text);(work/'checks.json').write_text(json.dumps(checks,indent=2));print('OK: '+text,flush=True)
 def run(command,env,expected=(0,),timeout=900):
  r=subprocess.run(list(map(str,command)),env=env,capture_output=True,timeout=timeout)
  text=r.stdout.decode(errors='replace')+r.stderr.decode(errors='replace')
  with (work/'commands.log').open('a',encoding='utf-8') as f:f.write(text+'\n')
  if r.returncode not in expected:raise RuntimeError('Command failed: '+text[-4500:])
  return text
 def engine(root,env,*args,expected=(0,)):return run([root/('_cyinstall/cyinstall'+suffix),'--json','--yes',*args],env,expected)
 def receipt(root):return json.loads((root/'_cyinstall/app-install.json').read_text())
 def environment(case):return dict(os.environ,CYI_SANDBOX=str(case/'sandbox'),CYI_RELEASES_DIR=str(work/'releases'))
 def default(case,name='CyAnnota'):return case/('sandbox/LocalAppData/Programs' if windows else 'sandbox/home/.local/opt')/name
 def setup(folder,info,env,target=None):
  file=folder/info['assets'][platform]['setup']['file']
  if not windows:file.chmod(0o755)
  command=[file,'--silent','--scope','user']
  if target is not None:command+=['--dir',target]
  return run(command,env)
 def labels(case,root):
  if windows:
   import winreg
   key='Software/CyInstaller-Sandbox/HKCU/Software/Microsoft/Windows/CurrentVersion/Uninstall/com.cyberalien.cyannota'.replace('/','\\')
   with winreg.OpenKey(winreg.HKEY_CURRENT_USER,key,0,winreg.KEY_READ|winreg.KEY_WOW64_64KEY) as handle:
    assert winreg.QueryValueEx(handle,'DisplayName')[0]=='CyAnnota'
    assert Path(winreg.QueryValueEx(handle,'InstallLocation')[0]).resolve()==root.resolve()
   assert list((case/'sandbox').rglob('CyAnnota.lnk'))
  else:
   entries=list((case/'sandbox').rglob('*.desktop'));assert any('\nName=CyAnnota\n' in p.read_text() for p in entries)
 def start(root,case,env):
  if windows:
   script="const root=process.argv[1];const {CyInstaller}=require(root+'/resources/app.asar/cyinstaller.cjs');const a=new CyInstaller({installationRoot:root,packaged:true});(async()=>{const r=await a.startup();if(r.code!==0)throw Error(JSON.stringify(r));await a.confirm();const s=a.getState();if(s.mode!=='managed'||s.currentVersion!=='0.4.6')throw Error(JSON.stringify(s));console.log(JSON.stringify({mode:s.mode,version:s.currentVersion}));})().catch(e=>{console.error(e);process.exitCode=1});"
   run([root/'CyAnnota.exe','-e',script,root],dict(env,ELECTRON_RUN_AS_NODE='1'));return
  log=case/'host.log'
  with log.open('w') as out:p=subprocess.Popen([root/'cyannota','--cyannota-browser','--cyannota-no-open'],env=env,stdout=out,stderr=subprocess.STDOUT,start_new_session=True)
  try:
   url=None
   for _ in range(600):
    for line in log.read_text().splitlines():
     if 'http://127.0.0.1:' in line:url=line[line.index('http://127.0.0.1:'):].strip()
    if url:break
    if p.poll() is not None:raise RuntimeError(log.read_text())
    time.sleep(.1)
   assert url
   with urllib.request.urlopen(url,timeout=30) as r:assert r.status==200
   def request(name,data={}):
    req=urllib.request.Request(url.rsplit('/',1)[0]+'/api/'+name,data=json.dumps(data).encode(),headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=60) as r:return json.load(r)
   request('ready');state=request('state');assert state['mode']=='managed' and state['currentVersion']=='0.4.6',state
   value={'version':1,'tabs':[],'workspaceInstructions':'Keep the installation-folder workspace'};request('workspace-write',value);assert request('workspace-read')==value
   request('close-request');token=request('heartbeat')['close'];request('close-result',{'token':token,'success':True});p.wait(timeout=30);assert p.returncode==0
  finally:
   if p.poll() is None:p.terminate();p.wait(timeout=15)
 def user_data(root,case):
  info=receipt(root);config=Path(info['paths']['config']);data=Path(info['paths']['data']);config.mkdir(parents=True,exist_ok=True);data.mkdir(parents=True,exist_ok=True)
  files={config/'folder-test-preferences.json':'{"language":"fr"}',data/'folder-test-project.txt':'Keep saved project',case/'external-user-project.txt':'Keep external user project'}
  for file,text in files.items():file.write_text(text)
  return files
 def kept(files):
  for file,text in files.items():assert file.read_text()==text,file.name
 def uninstall(root,case,env,files):
  engine(root,env,'uninstall')
  executable=root/('CyAnnota.exe' if windows else 'cyannota')
  for _ in range(300):
   if not executable.exists():break
   time.sleep(.1)
  assert not executable.exists();kept(files)
 for name,target in [('default',None),('custom',work/'custom'/'Chosen location with spaces'/'Editor')]:
  case=work/name;case.mkdir();env=environment(case);setup(release,metadata,env,target)
  root=target or default(case);info=receipt(root);assert Path(info['install_dir']).resolve()==root.resolve() and info['version']=='0.4.6'
  files=user_data(root,case);labels(case,root);engine(root,env,'verify');start(root,case,env);kept(files)
  mark(name+' destination: actual setup, product labels, packaged runtime startup and confirmation passed')
  uninstall(root,case,env,files);mark(name+' destination: uninstall removed the application and kept settings and projects')
 case=work/'existing';case.mkdir();env=environment(case);old_manifest=json.loads((baseline/'cyinstaller.json').read_text());name=old_manifest['install']['default_dir']['user'].rsplit('/',1)[-1]
 setup(baseline,old,env);root=default(case,name);original=receipt(root);files=user_data(root,case)
 engine(root,env,'check',expected=(100,102));engine(root,env,'update','--download-only',expected=(102,));engine(root,env,'update','--apply')
 updated=receipt(root);assert updated['version']=='0.4.6' and updated['install_dir']==original['install_dir'] and updated['paths']==original['paths']
 assert not default(case).exists() if name!='CyAnnota' else True
 labels(case,root);engine(root,env,'verify');start(root,case,env);kept(files)
 mark('Existing installation updated through its own engine without moving its registered directory or user profile')
 uninstall(root,case,env,files);mark('Updated existing installation uninstalled while keeping settings and projects')
 case=work/'occupied';case.mkdir();target=case/'CyAnnota';target.mkdir();sentinel=target/'keep.txt';sentinel.write_text('keep');env=environment(case)
 file=release/metadata['assets'][platform]['setup']['file'];run([file,'--silent','--scope','user','--dir',target],env,expected=tuple(range(1,30)))
 assert sentinel.read_text()=='keep' and not target.with_name('CyAnnota-CyInstaller').exists()
 mark('Occupied target refused with its files intact and no suffixed fallback directory')
 print(json.dumps({'platform':platform,'checks':checks},indent=2))

if __name__=='__main__':main()
