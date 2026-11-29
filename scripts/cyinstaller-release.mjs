import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { finalizeRelease } from './finalize-cyinstaller-release.mjs';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const options = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i], value = process.argv[i + 1];
  if (!['--cli', '--out', '--previous', '--app-dir', '--portable-app-dir'].includes(key) || !value) throw new Error('Usage: --cli <verified-native-cyinstall> [--out <new-folder>] [--previous <update.json>] [--app-dir <built-folder>] [--portable-app-dir <built-folder>]');
  options.set(key, value);
}
const metadata = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const linux = process.platform === 'linux', platform = linux ? 'linux-x64' : 'win-x64';
if (!['linux', 'win32'].includes(process.platform) || process.arch !== 'x64') throw new Error('Use a matching native Windows/Linux x64 host.');
const cli = options.get('--cli') || process.env.CYINSTALLER_CLI;
if (!cli || !path.isAbsolute(cli)) throw new Error('Provide the absolute path of the checksum-verified CyInstaller CLI.');
const manifestFile = path.join(root, '.cyinstaller/cyinstaller.json');
const manifest = JSON.parse(await fs.readFile(manifestFile, 'utf8'));
if (manifest.signing?.mode !== 'github' || manifest.signing.publisher_key || manifest.signing.root_key) throw new Error('This distribution explicitly requires signing.mode=github without signing keys.');
if (manifest.app.name !== 'CyAnnota' || manifest.install.allow_custom_dir !== true) throw new Error('Keep the CyAnnota product name and the custom installation folder choice.');
for (const value of Object.values(manifest.install.default_dir || {})) {
  const leaf = value.replaceAll('\\', '/').replace(/\/+$/, '').split('/').at(-1);
  if (!['CyAnnota', '{app.name}'].includes(leaf)) throw new Error('The default installation folder must use the real application name.');
}
const asar = require('@electron/asar');
async function validateApp(folder) {
  const built = JSON.parse(asar.extractFile(path.join(folder, 'resources/app.asar'), 'package.json').toString());
  if (built.version !== metadata.version) throw new Error('Rebuild the application: its version differs from package.json.');
  for (const name of ['main.cjs', 'preload.cjs', 'cyinstaller.cjs', 'portable-layout.cjs', 'documentation.cjs']) {
    asar.extractFile(path.join(folder, 'resources/app.asar'), name);
  }
  await fs.access(path.join(folder, linux ? 'cyannota' : 'CyAnnota.exe'));
  for (const name of ['_cyinstall', 'CyInstallerUpdate', 'CyInstallerUpdate.exe']) {
    if (await fs.lstat(path.join(folder,name)).then(()=>true,error=>{if(error.code==='ENOENT')return false;throw error;})) throw new Error('CyInstaller must generate its own engine state and portable updater.');
  }
}
const application = path.resolve(root, options.get('--app-dir') || (linux ? 'release/linux-unpacked' : 'release/win-unpacked'));
await validateApp(application);
const output = path.resolve(root, options.get('--out') || `release/cyinstaller/v${metadata.version}/${platform}`);
const args = ['release','--manifest',manifestFile,'--changelog',path.join(root,'CHANGELOG.md'),'--app-dir',application,'--version',metadata.version,'--out',output,'--platform',platform];
if (options.has('--portable-app-dir')) { const folder=path.resolve(root,options.get('--portable-app-dir'));await validateApp(folder);args.push('--portable-app-dir',folder); }
if (options.has('--previous')) args.push('--previous',path.resolve(options.get('--previous')));
for (const [check, expectation] of [[['--version'],'0.1.0'],[['manifest','validate',manifestFile],null],[['release','--help'],'--portable-app-dir']]) {
  const result=spawnSync(cli,check,{encoding:'utf8',windowsHide:true,shell:false});
  if(result.error || result.status!==0 || (expectation && !result.stdout.includes(expectation))) throw new Error('Incompatible CyInstaller CLI: '+(result.error?.message || result.stderr || result.stdout));
}
const env={...process.env};delete env.CYINSTALLER_SIGNING_KEY;delete env.CYINSTALLER_ROTATE_FROM_KEY;
const result=spawnSync(cli,args,{cwd:root,env,stdio:'inherit',windowsHide:true,shell:false});
if(result.error)throw result.error;
process.exitCode=result.status??1;
if(result.status===0)await finalizeRelease(cli,output);
