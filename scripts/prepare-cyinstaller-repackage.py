"""Prepare metadata/manual-only repackaging from a verified published payload, without rebuilding application binaries."""
import argparse,hashlib,json,os,shutil,stat,zipfile
from pathlib import Path,PurePosixPath

def digest(file):
 h=hashlib.sha256()
 with Path(file).open('rb') as stream:
  for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
 return h.hexdigest()

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 for key in ['source-release','out','cli']:parser.add_argument('--'+key,type=Path,required=True)
 args=parser.parse_args();repo=Path(__file__).resolve().parent.parent
 source=args.source_release.resolve();out=args.out.resolve();cli=args.cli.resolve()
 assert cli.is_file(),'Provide the native, checksum-verified CyInstaller CLI'
 assert not out.exists() or not any(out.iterdir()),'Use a new empty staging directory'
 out.mkdir(parents=True,exist_ok=True)
 update=json.loads((source/'update.json').read_text(encoding='utf-8'))
 old=json.loads((source/'cyinstaller.json').read_text(encoding='utf-8'))
 manifest=json.loads((repo/'.cyinstaller/cyinstaller.json').read_text(encoding='utf-8'))
 platform='win-x64' if os.name=='nt' else 'linux-x64'
 version=json.loads((repo/'package.json').read_text(encoding='utf-8'))['version']
 assert version==update['version']==json.loads((repo/'desktop/package.json').read_text(encoding='utf-8'))['version']
 assert old['app']['id']==manifest['app']['id']==update['app_id']=='com.cyberalien.cyannota'
 assert old['app']['name']==manifest['app']['name']=='CyAnnota'
 assert old['signing']==manifest['signing']==update['signing']=={'mode':'github'}
 before=json.loads(json.dumps(old));after=json.loads(json.dumps(manifest))
 before['install'].pop('default_dir',None);after['install'].pop('default_dir',None)
 assert before==after,'Repackaging must retain identity, trust, data paths and other installation behavior'
 assert digest(source/'cyinstaller.json')==update['manifest']['sha256']
 assets=update['assets'][platform];payload=source/assets['payload']['file'];engine=source/assets['engine']['file']
 for file,info in [(payload,assets['payload']),(engine,assets['engine'])]:
  assert file.stat().st_size==info['size'] and digest(file)==info['sha256'],'Source release asset changed: '+file.name
 suffix='.exe' if os.name=='nt' else ''
 with zipfile.ZipFile(engine) as archive:
  for filename in ['cyinstall'+suffix,'cyinstall-ui'+suffix]:
   matches=[name for name in archive.namelist() if PurePosixPath(name).name==filename]
   assert len(matches)==1 and digest(cli.parent/filename)==hashlib.sha256(archive.read(matches[0])).hexdigest(),'Engine differs from the published verified release'
 app=out/'app';app.mkdir();original={}
 with zipfile.ZipFile(payload) as archive:
  for item in archive.infolist():
   relative=PurePosixPath(item.filename)
   assert not relative.is_absolute() and '..' not in relative.parts and '\\' not in item.filename and ':' not in item.filename,item.filename
   assert stat.S_IFMT(item.external_attr>>16)!=stat.S_IFLNK,'Payload symlinks require separate review'
   target=app.joinpath(*relative.parts);assert target.resolve().is_relative_to(app.resolve())
   if item.is_dir():target.mkdir(parents=True,exist_ok=True);continue
   target.parent.mkdir(parents=True,exist_ok=True);h=hashlib.sha256()
   with archive.open(item) as incoming,target.open('wb') as output:
    for block in iter(lambda:incoming.read(1024*1024),b''):output.write(block);h.update(block)
   original[item.filename]=h.hexdigest()
   mode=(item.external_attr>>16)&0o777
   if os.name!='nt' and mode:target.chmod(mode)
 documentation=(app/'resources/Documentation').resolve()
 assert documentation.is_relative_to(app.resolve()) and documentation==app/'resources/Documentation'
 if documentation.exists():shutil.rmtree(documentation)
 shutil.copytree(repo/'Documentation',documentation)
 for name in ['cyinstaller.json','cyinstaller.linux.json']:
  target=app/'resources/legal'/name
  if target.exists():shutil.copyfile(repo/'.cyinstaller/cyinstaller.json',target)
 def mutable(name):return name.startswith('resources/Documentation/') or name in ['resources/legal/cyinstaller.json','resources/legal/cyinstaller.linux.json']
 current={p.relative_to(app).as_posix():digest(p) for p in app.rglob('*') if p.is_file()}
 assert {k:v for k,v in original.items() if not mutable(k)}=={k:v for k,v in current.items() if not mutable(k)},'Application binaries or code changed'
 report={'version':version,'platform':platform,'sourcePayloadSHA256':assets['payload']['sha256'],'unchangedApplicationFiles':sum(not mutable(n) for n in original),'changedResources':[n for n,h in current.items() if original.get(n)!=h]}
 (out/'repackage-check.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
 print(json.dumps(report,indent=2))

if __name__=='__main__':main()
