import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const [cli,windows,linux,output]=process.argv.slice(2);
if(!cli||!windows||!linux||!output)throw Error('Usage: <verified-native-cli> <windows-release> <linux-release> <new-output>');
await fs.mkdir(output,{recursive:true});if((await fs.readdir(output)).length)throw Error('Use an empty output directory.');
const first=JSON.parse(await fs.readFile(path.join(windows,'cyinstaller.json'),'utf8'));
if(first.signing?.mode!=='github')throw Error('This merge supports the explicit GitHub verification mode only.');
const versions=[];
for(const directory of [windows,linux]){
 const manifest=await fs.readFile(path.join(directory,'cyinstaller.json'));
 if(!manifest.equals(await fs.readFile(path.join(windows,'cyinstaller.json'))))throw Error('Platform manifests differ.');
 const update=JSON.parse(await fs.readFile(path.join(directory,'update.json'),'utf8'));versions.push(update.version);
 for(const name of await fs.readdir(directory)){
  if(['update.json','SHA256SUMS.txt'].includes(name))continue;
  if(name.endsWith('.sig'))throw Error('Unexpected signature in a GitHub-mode release.');
  const target=path.join(output,name),source=path.join(directory,name);
  try{await fs.copyFile(source,target,fs.constants.COPYFILE_EXCL);}catch(error){if(error.code!=='EEXIST'||!(await fs.readFile(source)).equals(await fs.readFile(target)))throw error;}
 }
}
if(new Set(versions).size!==1)throw Error('Platform versions differ.');
const result=spawnSync(cli,['release-manifest','--manifest',path.join(output,'cyinstaller.json'),'--changelog','CHANGELOG.md','--version',versions[0],'--assets',output],{stdio:'inherit',shell:false,windowsHide:true});
if(result.status!==0)throw Error('CyInstaller metadata generation failed.');
const update=JSON.parse(await fs.readFile(path.join(output,'update.json'),'utf8'));
if(!update.assets['win-x64']||!update.assets['linux-x64']?.deb||update.signing?.mode!=='github')throw Error('Incomplete cross-platform release metadata.');
const sums=[];for(const name of (await fs.readdir(output)).sort()){const bytes=await fs.readFile(path.join(output,name));sums.push(createHash('sha256').update(bytes).digest('hex')+'  '+name);}
await fs.writeFile(path.join(output,'SHA256SUMS.txt'),sums.join('\n')+'\n');
console.log('Combined Windows/Linux release: '+versions[0]);
