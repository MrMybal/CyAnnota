import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const name = 'node-v24.22.3-linux-x64';
const expected = '061ec3e3062115705b56b51fa9cc330ab50d34b6969387d4e4b1a50c6809acc2';
const directory = path.join(root, '.runtime-cache', 'linux-node');
const archive = path.join(directory, name + '.tar.gz');
await fs.mkdir(directory, { recursive: true });
let bytes = await fs.readFile(archive).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
if (!bytes) {
  const response = await fetch('https://nodejs.org/dist/v24.22.3/' + name + '.tar.gz', { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw new Error('Unable to obtain the pinned Linux browser-host runtime: HTTP ' + response.status);
  bytes = Buffer.from(await response.arrayBuffer());
}
if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('The Linux Node.js runtime checksum does not match the pinned official distribution.');
await fs.writeFile(archive, bytes);
const result = spawnSync('tar', ['-xzf', archive, '-C', directory, name + '/bin/node', name + '/LICENSE'], { encoding: 'utf8', windowsHide: true, shell: false });
if (result.error || result.status !== 0) throw new Error('Cannot extract the verified Node.js runtime: ' + (result.error?.message || result.stderr));
console.log('Verified Linux browser-host runtime: Node.js 24.22.3 x64.');
