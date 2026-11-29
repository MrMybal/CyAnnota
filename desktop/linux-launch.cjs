const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { createBrowserHost, openBrowser } = require('./browser-host.cjs');

function namespaceSandboxAvailable(run = spawnSync) {
  const probe = run('unshare', ['--user', '--map-root-user', '--net', '--pid', '--fork', 'true'], {
    encoding: 'utf8', timeout: 4000, stdio: 'ignore', shell: false,
  });
  return !probe.error && probe.status === 0;
}

async function launch({ root, args = [], browserOnly = false, noOpen = false, runProbe = namespaceSandboxAvailable } = {}) {
  if (process.getuid?.() === 0) throw new Error('Launch CyAnnota as your normal user. / Lancez CyAnnota avec votre utilisateur habituel.');
  if (args.some(arg => ['--no-sandbox', '--disable-namespace-sandbox', '--disable-seccomp-filter-sandbox'].some(flag => arg === flag || arg.startsWith(flag + '=')))) {
    throw new Error('Sandbox-disabling flags are unsupported. Use --cyannota-browser for the local browser edition.');
  }
  const runtime = path.join(root, 'cyannota-runtime');
  const forwarded = args.filter(arg => !['--cyannota-browser', '--cyannota-no-open'].includes(arg));
  const libraries = spawnSync('ldd', [runtime], { encoding: 'utf8', timeout: 4000, shell: false });
  const nativeAvailable = !libraries.error && libraries.status === 0 && !libraries.stdout.includes('not found');
  if (!browserOnly && nativeAvailable && runProbe()) {
    const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE;
    const child = spawn(runtime, ['--disable-setuid-sandbox', ...forwarded], { cwd: root, env, stdio: 'inherit', shell: false });
    for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => child.kill(signal));
    child.on('error', error => { console.error(error.message); process.exitCode = 1; });
    child.on('exit', code => { process.exitCode = code || 0; });
    return { mode: 'electron', child };
  }
  const host = await createBrowserHost({ root, args: forwarded });
  console.log('CyAnnota · local browser mode / mode navigateur local: ' + host.url);
  const close = () => host.requestClose().catch(error => console.error(error.message));
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, close);
  host.onExit = () => process.exit(0);
  if (!noOpen) openBrowser(host.url);
  return { mode: 'browser', host };
}

if (require.main === module) {
  const root = path.resolve(__dirname, '../..');
  const args = process.argv.slice(2);
  launch({ root, args, browserOnly: args.includes('--cyannota-browser'), noOpen: args.includes('--cyannota-no-open') })
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { namespaceSandboxAvailable, launch };
