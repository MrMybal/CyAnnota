import { access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const installed = await access(path.join(here, 'node_modules/cydoc/tools/build.mjs')).then(() => true, () => false);
if (!installed) {
  // App builds keep their existing entry points; no workflow changes are required.
  const npmCli = process.env.npm_execpath;
  if (!npmCli) throw new Error('Run npm ci --prefix .CyDocBuild, then retry.');
  const result = spawnSync(process.execPath, [npmCli, 'ci', '--prefix', here, '--ignore-scripts', '--no-audit', '--no-fund'], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
await import('./build.mjs');
