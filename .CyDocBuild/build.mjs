import { readFile, writeFile, cp, mkdir, rename, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildSite } from './node_modules/cydoc/tools/build.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.dirname(here);
const output = path.join(appRoot, 'Documentation');
const staging = path.join(here, '.output');
const backup = path.join(here, '.previous-output');
const config = JSON.parse(await readFile(path.join(here, 'cydoc.config.json'), 'utf8'));
const application = JSON.parse(await readFile(path.join(appRoot, 'package.json'), 'utf8'));
const dependency = JSON.parse(await readFile(path.join(here, 'node_modules/cydoc/package.json'), 'utf8'));
if (dependency.version !== '0.2.0') throw new Error('This manual is pinned to CyDoc 0.2.0.');
if (config.out !== '../Documentation') throw new Error('Keep the published manual at Documentation/.');
config.version = application.version;
await writeFile(path.join(here, 'cydoc.config.json'), JSON.stringify(config, null, 2) + '\n');
// Compile into a fresh, bounded directory: never retain obsolete media in the export.
await rm(staging, { recursive: true, force: true });
await buildSite(path.join(here, 'cydoc.config.json'), { out: '.output' });
await mkdir(path.join(staging, 'DocData/notices'), { recursive: true });
await cp(path.join(here, 'notices'), path.join(staging, 'DocData/notices'), { recursive: true });
await cp(path.join(appRoot, 'LICENSE'), path.join(staging, 'DocData/notices/CyAnnota-AGPL-3.0.txt'));
await writeFile(path.join(staging, 'DocData/reader-version.json'), JSON.stringify({
  name: 'CyDoc', version: dependency.version,
  commit: '9837f81', application: application.version,
}, null, 2) + '\n');
const exists = async (target) => stat(target).then(() => true).catch(error => {
  if (error.code === 'ENOENT') return false;
  throw error;
});
if (await exists(backup)) throw new Error('A previous documentation export backup needs review before rebuilding.');
const hadOutput = await exists(output);
if (hadOutput) await rename(output, backup);
try { await rename(staging, output); }
catch (error) { if (hadOutput) await rename(backup, output); throw error; }
if (hadOutput) await rm(backup, { recursive: true, force: true });
// Next/Vite development serve public/; the static build copies the canonical export.
const publicCopy = path.join(appRoot, 'public', 'Documentation');
await rm(publicCopy, { recursive: true, force: true });
await cp(output, publicCopy, { recursive: true });
console.log(`Manual ready: ${output} (CyDoc ${dependency.version}, English + French).`);
