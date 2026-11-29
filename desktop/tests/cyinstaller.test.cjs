const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { APP_ID, CyInstaller, parseResult } = require('../cyinstaller.cjs');

function fixture(t, { registration = true, ui = true, appId = APP_ID } = {}) {
  const task = fs.mkdtempSync(path.join(os.tmpdir(), 'cyannota-updater-'));
  t.after(() => fs.rmSync(task, { recursive: true, force: true }));
  const root = path.join(task, 'application');
  const engine = path.join(root, '_cyinstall');
  fs.mkdirSync(engine, { recursive: true });
  const executable = process.platform === 'win32' ? '.exe' : '';
  fs.writeFileSync(path.join(engine, 'cyinstall' + executable), 'test fixture');
  if (ui) fs.writeFileSync(path.join(engine, 'cyinstall-ui' + executable), 'test fixture');
  if (registration) {
    fs.writeFileSync(path.join(engine, 'app-install.json'), JSON.stringify({ schema_version: 1, app_id: appId,
      version: '0.4.5', scope: 'user', install_dir: root, paths: { config: path.join(task, 'profile'), data: path.join(task, 'profile') } }));
    fs.writeFileSync(path.join(engine, 'cyinstaller.json'), JSON.stringify({ app: { id: appId } }));
  }
  return { root, engine };
}

function fakeProcess(response = { code: 0, status: 'up_to_date' }, delay = 0) {
  const calls = [];
  let active = 0, maximumActive = 0;
  const spawnProcess = (file, args, options) => {
    const child = new EventEmitter();
    child.stdout = new PassThrough(); child.stderr = new PassThrough();
    child.kill = () => { child.killed = true; };
    child.unref = () => { child.unreferenced = true; };
    calls.push({ file, args, options, child });
    if (file.includes('cyinstall-ui')) {
      setImmediate(() => child.emit('spawn'));
    } else {
      active++; maximumActive = Math.max(maximumActive, active);
      setTimeout(() => {
        const result = typeof response === 'function' ? response(args) : response;
        child.stdout.write(JSON.stringify({ v: 1, type: 'step', step: 'resolve' }) + '\n');
        child.stdout.write(JSON.stringify({ v: 1, type: 'result', ...result }) + '\n');
        child.stdout.end(); active--; child.emit('close', result.code);
      }, delay);
    }
    return child;
  };
  return { calls, spawnProcess, maximumActive: () => maximumActive };
}

test('uses the final versioned result and refuses missing/mismatched results', () => {
  assert.equal(parseResult('{"v":1,"type":"log"}\n{"v":1,"type":"result","code":100,"status":"update_available"}', 100).status, 'update_available');
  assert.throws(() => parseResult('{"type":"log"}', 0), /no valid final result/);
  assert.throws(() => parseResult('{"v":1,"type":"result","code":0}', 5), /no valid final result/);
});

test('development and legacy copies never launch an engine automatically', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess();
  const development = new CyInstaller({ installationRoot: task.root, packaged: false, spawnProcess: fake.spawnProcess });
  assert.equal((await development.check({ auto: true })).mode, 'development');
  const legacy = new CyInstaller({ installationRoot: path.dirname(task.root), packaged: true, spawnProcess: fake.spawnProcess });
  assert.equal((await legacy.check()).mode, 'unmanaged');
  assert.equal(fake.calls.length, 0);
});

test('foreign registrations and missing engine/UI require repair', async (t) => {
  for (const settings of [{ appId: 'other.product' }, { ui: false }, { registration: false }]) {
    const task = fixture(t, settings);
    const adapter = new CyInstaller({ installationRoot: task.root, packaged: true });
    assert.equal(adapter.getState().mode, 'repair-required');
    await assert.rejects(adapter.openWindow());
  }
});

test('automatic checks use --auto while explicit checks preserve engine results', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess({ code: 100, status: 'update_available', current_version: '0.4.5', latest_version: '0.4.6', offline: true });
  const adapter = new CyInstaller({ installationRoot: task.root, packaged: true, spawnProcess: fake.spawnProcess });
  await adapter.check({ auto: true });
  const manual = await adapter.check();
  assert(fake.calls[0].args.includes('--auto'));
  assert(!fake.calls[1].args.includes('--auto'));
  assert.equal(fake.calls[1].options.cwd, task.engine);
  assert.equal(fake.calls[1].options.shell, false);
  assert.equal(manual.latestVersion, '0.4.6');
  assert.equal(manual.result.offline, true);
});

test('failures do not masquerade as up to date and keep engine details', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess({ code: 5, status: 'error', message: 'Offline, no verified release cache' });
  const adapter = new CyInstaller({ installationRoot: task.root, packaged: true, spawnProcess: fake.spawnProcess });
  await assert.rejects(adapter.check(), /Offline, no verified release cache/);
  assert.equal(adapter.getState().status, 'error');
  assert.equal(adapter.getState().busy, false);
});

test('engine operations are serialized and duplicate checks are coalesced', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess({ code: 0, status: 'ok' }, 15);
  const adapter = new CyInstaller({ installationRoot: task.root, packaged: true, spawnProcess: fake.spawnProcess });
  await Promise.all([adapter.startup(), adapter.check({ auto: true }), adapter.check({ auto: true }), adapter.check()]);
  assert.equal(fake.maximumActive(), 1);
  assert.equal(fake.calls.length, 3);
});

test('opening an update window is detached and does not apply or close the app', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess();
  const adapter = new CyInstaller({ installationRoot: task.root, packaged: true, spawnProcess: fake.spawnProcess });
  const result = await adapter.openWindow({ pid: 1234, locale: 'fr' });
  assert(result.opened);
  assert.deepEqual(fake.calls[0].args, ['update', 'ui', '--app', APP_ID, '--scope', 'user', '--wait-pid', '1234', '--relaunch', '--lang', 'fr']);
  assert(fake.calls[0].options.detached);
  assert(fake.calls[0].child.unreferenced);
  await assert.rejects(adapter.openWindow(), /already in progress/);
  fake.calls[0].child.emit('exit', 0);
  await adapter.check();
});

test('startup rollback signal is retained and uses the installed rollback window', async (t) => {
  const task = fixture(t);
  const fake = fakeProcess({ code: 103, status: 'rollback_suggested' });
  const adapter = new CyInstaller({ installationRoot: task.root, packaged: true, spawnProcess: fake.spawnProcess });
  assert.equal((await adapter.startup()).code, 103);
  assert.equal(adapter.getState().status, 'rollback-suggested');
  await adapter.openWindow({ rollback: true, pid: 42 });
  assert.equal(fake.calls[1].args[0], 'startup');
});


test('only a matching Linux Debian system receipt may omit per-user profile paths', () => {
  const { hasExpectedProfilePaths } = require('../cyinstaller.cjs');
  const manifest={linux_packages:{deb:{enabled:true,package:'cyannota'}}};
  const info={scope:'machine',package:{type:'deb',name:'cyannota'},paths:{}};
  assert.equal(hasExpectedProfilePaths(info,manifest,'linux'),true);
  assert.equal(hasExpectedProfilePaths(info,manifest,'win32'),false);
  assert.equal(hasExpectedProfilePaths({...info,scope:'user'},manifest,'linux'),false);
  assert.equal(hasExpectedProfilePaths({...info,package:{type:'deb',name:'other-app'}},manifest,'linux'),false);
  assert.equal(hasExpectedProfilePaths({scope:'user',paths:{}},manifest,'linux'),false);
});
