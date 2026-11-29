"""Validate actual CyInstaller GitHub-mode installers and relocated portable copies, without signing keys."""
import argparse,hashlib,json,os,shutil,subprocess,zipfile
from pathlib import Path


def main():
 p=argparse.ArgumentParser(description=__doc__)
 for name in ('cli','first-release','next-release','work'):p.add_argument('--'+name,type=Path,required=True)
 a=p.parse_args();repo=Path(__file__).resolve().parent.parent;work=a.work.resolve()
 if work.exists() and any(work.iterdir()):raise RuntimeError('Use a new empty work directory.')
 work.mkdir(parents=True,exist_ok=True)
 platform='win-x64' if os.name=='nt' else 'linux-x64';suffix='.exe' if os.name=='nt' else ''
 first=json.loads((a.first_release/'update.json').read_text(encoding='utf-8'));second=json.loads((a.next_release/'update.json').read_text(encoding='utf-8'))
 assert first['app_id']==second['app_id']=='com.cyberalien.cyannota' and first['version']!=second['version']
 for item in (first,second):assert item['signing']['mode']=='github'
 releases=work/'releases';env=dict(os.environ,CYI_SANDBOX=str(work/'sandbox'),CYI_RELEASES_DIR=str(releases))
 for version,folder in [(first['version'],a.first_release),(second['version'],a.next_release)]:shutil.copytree(folder,releases/'MrMybal/CyAnnota'/('v'+version))
 first_dir=releases/'MrMybal/CyAnnota'/('v'+first['version']);second_dir=first_dir.parent/('v'+second['version'])
 checks=[]
 def mark(message):
  checks.append(message);print('OK: '+message,flush=True);(work/'checks.json').write_text(json.dumps(checks,indent=2),encoding='utf-8')
 def run(*command,expected=(0,),environment=env,timeout=900):
  result=subprocess.run(list(map(str,command)),cwd=repo,env=environment,capture_output=True,timeout=timeout)
  text=result.stdout.decode('utf-8',errors='replace')+result.stderr.decode('utf-8',errors='replace')
  if result.returncode not in expected:raise RuntimeError(f'Command failed ({result.returncode}): '+text[-7000:])
  return text
 def setup(directory,metadata):return directory/metadata['assets'][platform]['setup']['file']
 def engine(root,*parts,expected=(0,)):return run(root/('_cyinstall/cyinstall'+suffix),'--json',*parts,expected=expected)
 def receipt(root):return json.loads((root/'_cyinstall/app-install.json').read_text(encoding='utf-8'))
 def snapshot(root):return {str(f.relative_to(root)):hashlib.sha256(f.read_bytes()).hexdigest() for f in root.rglob('*') if f.is_file()}
 def adapter(root,operation):
  source="const {CyInstaller}=require('./desktop/cyinstaller.cjs');const a=new CyInstaller({installationRoot:process.argv[1],packaged:true});a[process.argv[2]]().then(result=>console.log(JSON.stringify({result,state:a.getState()}))).catch(e=>{console.error(e);process.exitCode=1});"
  return json.loads(run('node','-e',source,root,operation).strip().splitlines()[-1])
 def extract(archive,root):
  root.mkdir()
  with zipfile.ZipFile(archive) as z:
   for item in z.infolist():
    target=(root/item.filename).resolve()
    if not target.is_relative_to(root.resolve()):raise RuntimeError('Unsafe archive path')
   z.extractall(root)
   if os.name!='nt':
    for item in z.infolist():
     mode=(item.external_attr>>16)&0o777
     if mode and not item.is_dir():(root/item.filename).chmod(mode)
 for directory,metadata in [(first_dir,first),(second_dir,second)]:
  assert json.loads((directory/'cyinstaller.json').read_text(encoding='utf-8'))['signing']=={'mode':'github'}
  for item in metadata['assets'][platform].values():assert hashlib.sha256((directory/item['file']).read_bytes()).hexdigest()==item['sha256']
 mark('Actual release assets match the GitHub-mode metadata and all platform SHA-256 entries')
 fresh=work/'fresh-current';fresh_env=dict(env,CYI_SANDBOX=str(work/'fresh-sandbox'))
 current_setup=setup(second_dir,second)
 if os.name!='nt':current_setup.chmod(0o755)
 run(current_setup,'--silent','--scope','user','--dir',fresh,environment=fresh_env)
 assert receipt(fresh)['version']==second['version']
 run(fresh/('_cyinstall/cyinstall'+suffix),'--json','verify',environment=fresh_env)
 mark('The produced current offline installer installs and verifies a real fresh user copy')
 installed=work/'installed';previous_setup=setup(first_dir,first)
 if os.name!='nt':previous_setup.chmod(0o755)
 occupied=work/'occupied';occupied.mkdir();(occupied/'keep.txt').write_text('Keep existing data')
 run(previous_setup,'--silent','--scope','user','--dir',occupied,expected=tuple(range(1,21)));assert (occupied/'keep.txt').read_text()=='Keep existing data'
 run(previous_setup,'--silent','--scope','user','--dir',installed);engine(installed,'verify')
 profile=Path(receipt(installed)['paths']['config']);profile.mkdir(parents=True,exist_ok=True);(profile/'test-preferences.json').write_text('{"language":"fr"}')
 user_file=work/'external-user-project.txt';user_file.write_text('Keep original user project')
 installed_before=snapshot(installed);global_before=snapshot(work/'sandbox')
 one=work/'portable-A';two=work/'portable-B'
 for root in (one,two):
  extract(first_dir/first['assets'][platform]['portable']['file'],root)
  assert receipt(root)['portable'] is True and receipt(root)['install_dir']=='.'
  for category in ('config','data','cache','logs'):
   folder=root/'UserData'/category;folder.mkdir(parents=True,exist_ok=True);(folder/'keep.txt').write_text('Preserve '+category)
 before_data=snapshot(one/'UserData');before_two=snapshot(two)
 moved=work/'Portable moved';shutil.move(one,moved);one=moved
 engine(one,'verify');assert adapter(one,'startup')['state']['portable'] is True;adapter(one,'confirm')
 result=adapter(one,'check');assert result['state']['latestVersion']==second['version']
 mark('A moved portable copy uses its own real engine for startup, confirmation and update discovery')
 remote=second_dir/second['assets'][platform]['portable_payload']['file'];old_length=remote.stat().st_size
 try:
  with remote.open('ab') as stream:stream.write(b'altered')
  engine(one,'update','--download-only',expected=(4,))
 finally:
  with remote.open('r+b') as stream:stream.truncate(old_length)
 assert receipt(one)['version']==first['version']
 mark('An altered portable payload is refused without replacing the application')
 engine(one,'update','--download-only',expected=(102,));engine(one,'update','--apply');assert receipt(one)['version']==second['version']
 adapter(one,'startup');adapter(one,'confirm');engine(one,'verify')
 assert snapshot(one/'UserData')==before_data and snapshot(two)==before_two and snapshot(installed)==installed_before and snapshot(work/'sandbox')==global_before
 mark('Portable update preserves every user-data category, the other portable and the installed copy')
 moved=work/'Portable moved twice';shutil.move(one,moved);one=moved
 engine(one,'rollback');adapter(one,'startup');adapter(one,'confirm');engine(one,'verify')
 assert receipt(one)['version']==first['version'] and snapshot(one/'UserData')==before_data and snapshot(two)==before_two
 mark('Portable rollback after a second relocation restores the previous app and preserves local data')
 engine(installed,'check',expected=(100,102));engine(installed,'update','--download-only',expected=(102,));engine(installed,'update','--apply')
 assert receipt(installed)['version']==second['version'];adapter(installed,'startup');adapter(installed,'confirm');engine(installed,'verify')
 assert (profile/'test-preferences.json').read_text()=='{"language":"fr"}' and user_file.read_text()=='Keep original user project' and snapshot(two)==before_two
 engine(installed,'rollback');adapter(installed,'startup');adapter(installed,'confirm');engine(installed,'verify');assert receipt(installed)['version']==first['version']
 mark('Installed update and rollback preserve configuration, external project data and the independent portable')
 print(json.dumps({'platform':platform,'checks':checks,'guiLifecycle':False},indent=2))

if __name__=='__main__':main()
