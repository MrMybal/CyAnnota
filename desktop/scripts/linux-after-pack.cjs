const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async context => {
  if (context.electronPlatformName !== 'linux') return;
  const root = path.resolve(context.appOutDir);
  const source = path.resolve(__dirname, '../..', '.runtime-cache', 'linux-node', 'node-v24.22.3-linux-x64');
  await fs.mkdir(path.join(root, 'resources', 'browser-host'), { recursive: true });
  await fs.copyFile(path.join(source, 'bin/node'), path.join(root, 'resources/browser-host/node'));
  await fs.chmod(path.join(root, 'resources/browser-host/node'), 0o755);
  await fs.copyFile(path.join(source, 'LICENSE'), path.join(root, 'resources/legal/Node-LICENSE.txt'));
  // Copy shared modules after packing: extraResources would exclude them from app.asar.
  for (const name of ['cyinstaller.cjs', 'portable-layout.cjs']) {
    await fs.copyFile(path.resolve(__dirname, '..', name), path.join(root, 'resources/browser-host', name));
  }
  const executable = path.join(root, 'cyannota');
  await fs.rename(executable, path.join(root, 'cyannota-runtime'));
  await fs.writeFile(executable, '#!/bin/sh\nset -eu\nentry=$(readlink -f -- "$0")\nroot=$(CDPATH= cd -- "$(dirname -- "$entry")" && pwd -P)\nexec "$root/resources/browser-host/node" "$root/resources/browser-host/linux-launch.cjs" "$@"\n', { mode: 0o755 });
  await fs.chmod(executable, 0o755);
  await fs.chmod(path.join(root, 'cyannota-runtime'), 0o755);
  // Ship an ordinary helper; root ownership or setuid permissions are never configured.
  await fs.chmod(path.join(root, 'chrome-sandbox'), 0o755);
};
