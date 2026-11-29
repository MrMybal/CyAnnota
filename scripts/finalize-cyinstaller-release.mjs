import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function finalizeRelease(cli,output){
 const manifestFile=path.join(root,'.cyinstaller/cyinstaller.json');
 const manifest=JSON.parse(await fs.readFile(manifestFile,'utf8'));
 if(manifest.signing?.mode!=='github')throw Error('This finalizer requires explicit GitHub verification.');
 const metadata=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
 const platform=process.platform==='linux'?'linux-x64':'win-x64';
 const setup=path.join(output,(manifest.app.file_name||manifest.app.name)+'-'+platform+'-websetup'+(process.platform==='linux'?'.run':'.exe'));
 const invoke=args=>{const r=spawnSync(cli,args,{cwd:root,shell:false,windowsHide:true,stdio:'inherit'});if(r.error||r.status!==0)throw Error(r.error?.message||'CyInstaller packaging failed.');};
 // The online bootstrap must query the same channel as the app's managed updater.
 invoke(['pack','--manifest',manifestFile,'--online','--version',metadata.version,'--channel',manifest.update.default_channel,'--out',setup]);
 invoke(['release-manifest','--manifest',manifestFile,'--changelog',path.join(root,'CHANGELOG.md'),'--version',metadata.version,'--assets',output]);
 const lines=[];
 for(const name of (await fs.readdir(output)).filter(n=>n!=='SHA256SUMS.txt').sort()){
  const bytes=await fs.readFile(path.join(output,name));lines.push(createHash('sha256').update(bytes).digest('hex')+'  '+name);
 }
 await fs.writeFile(path.join(output,'SHA256SUMS.txt'),lines.join('\n')+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [cli,output]=process.argv.slice(2);if(!cli||!output)throw Error('Usage: <verified-native-cli> <release-directory>');await finalizeRelease(cli,path.resolve(output));
}
