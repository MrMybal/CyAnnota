const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { APP_ID, DEFAULT_PATHS, readPortableLayout, configurePortableStorage, resolveLocalPath, encodeSaveDirectory, decodeSaveDirectory } = require('../portable-layout.cjs');
const { CyInstaller } = require('../cyinstaller.cjs');

function fixture(t) {
  const task = fs.mkdtempSync(path.join(os.tmpdir(), 'cyannota-portable-'));
  t.after(() => { assert.ok(path.basename(task).startsWith('cyannota-portable-')); fs.rmSync(task, { recursive: true, force: true }); });
  const root = path.join(task, 'copy é');
  const engine = path.join(root, '_cyinstall');
  fs.mkdirSync(engine, { recursive: true });
  const write = (name, value) => fs.writeFileSync(path.join(engine, name), JSON.stringify(value));
  const info = { schema_version: 1, portable: true, scope: 'user', app_id: APP_ID, install_dir: '.', version: '0.4.5', paths: { ...DEFAULT_PATHS, extra: [] } };
  const manifest = { app: { id: APP_ID }, portable: { windows: true, linux: true, ...DEFAULT_PATHS } };
  write('portable.json', { portable_format: 1, app_id: APP_ID });
  write('app-install.json', info); write('cyinstaller.json', manifest);
  for (const name of ['cyinstall', 'cyinstall-ui', 'cyinstall.exe', 'cyinstall-ui.exe']) fs.writeFileSync(path.join(engine, name), 'engine fixture');
  return { task, root, engine, info, manifest, write };
}

test('relative portable state resolves from its own root after a folder move, independently of cwd', t => {
  const f = fixture(t);
  for (const platform of ['win32', 'linux']) assert.equal(readPortableLayout(f.root, { platform }).installation.portable, true);
  const first = readPortableLayout(f.root);
  const settings = new Map();
  configurePortableStorage({ setPath: (name, dir) => settings.set(name, dir) }, first);
  assert.equal(settings.get('userData'), path.join(f.root, 'UserData/config'));
  assert.equal(settings.get('sessionData'), path.join(f.root, 'UserData/cache'));
  assert.equal(settings.get('logs'), path.join(f.root, 'UserData/logs'));
  const project = path.join(first.paths.data, 'kept.txt'); fs.writeFileSync(project, 'keep project');
  const prefs = encodeSaveDirectory(first, first.paths.data);
  assert.equal(prefs.lastSaveDirectoryRelative, true);
  const moved = path.join(f.task, 'Moved again'); fs.renameSync(f.root, moved);
  const second = readPortableLayout(moved);
  assert.equal(decodeSaveDirectory(second, prefs), path.join(moved, 'UserData/data'));
  assert.equal(fs.readFileSync(path.join(second.paths.data, 'kept.txt'), 'utf8'), 'keep project');
  assert.equal(second.installation.install_dir, moved);
});

test('two portable copies have independent profiles, caches and save directories', t => {
  const f = fixture(t), copy = path.join(f.task, 'copy B');
  fs.mkdirSync(path.join(copy, '_cyinstall'), { recursive: true });
  for (const name of fs.readdirSync(f.engine)) fs.copyFileSync(path.join(f.engine, name), path.join(copy, '_cyinstall', name));
  const a = readPortableLayout(f.root), b = readPortableLayout(copy);
  configurePortableStorage({setPath() {}}, a); configurePortableStorage({setPath() {}}, b);
  fs.writeFileSync(path.join(a.paths.config, 'settings.json'), 'copy A');
  assert.equal(fs.existsSync(path.join(b.paths.config, 'settings.json')), false);
  assert.notEqual(a.paths.cache, b.paths.cache);
  assert.equal(decodeSaveDirectory(null, { lastSaveDirectoryRelative: true, lastSaveDirectory: 'UserData/data' }), null);
  assert.deepEqual(encodeSaveDirectory(a, f.task), { lastSaveDirectory: f.task });
});

test('portable state never falls back to a global profile when a marker or receipt is invalid', t => {
  for (const mutate of [
    f => f.write('portable.json', { portable_format: 9, app_id: APP_ID }),
    f => f.write('portable.json', { portable_format: 1, app_id: 'other.product' }),
    f => f.write('app-install.json', { ...f.info, install_dir: f.root }),
    f => f.write('app-install.json', { ...f.info, portable: false }),
    f => f.write('app-install.json', { ...f.info, scope: 'machine' }),
    f => f.write('app-install.json', { ...f.info, paths: { ...f.info.paths, config: '../outside' } }),
    f => fs.unlinkSync(path.join(f.engine, 'portable.json')),
    f => fs.unlinkSync(path.join(f.engine, process.platform === 'win32' ? 'cyinstall.exe' : 'cyinstall')),
  ]) {
    const f=fixture(t); mutate(f);
    assert.throws(() => readPortableLayout(f.root));
    assert.equal(new CyInstaller({installationRoot:f.root,packaged:true}).getState().mode, 'repair-required');
    assert.equal(fs.existsSync(path.join(f.root, 'UserData')), false);
  }
});

test('relative paths reject traversal, reserved engine folders and junction escapes before any write', t => {
  const f=fixture(t);
  for (const invalid of ['.', '..', '../outside', 'C:/outside', '/tmp/outside', 'UserData/../outside', '_cyinstall/state', '_hooks/custom', 'CyInstallerUpdate.exe/x', 'UserData/config.']) {
    assert.throws(() => resolveLocalPath(f.root, invalid), invalid);
  }
  const outside=path.join(f.task, 'outside');fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(f.root, 'UserData'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => readPortableLayout(f.root), /escapes/);
  assert.deepEqual(fs.readdirSync(outside), []);
});

test('a portable update uses only its local engine and keeps the ordinary update-window lifecycle', async t => {
  const f=fixture(t), calls=[];
  const spawnProcess=(file,args,options)=>{
    const child=new EventEmitter();child.stdout=new PassThrough();child.stderr=new PassThrough();child.unref=()=>{};child.kill=()=>{};
    calls.push({file,args,options,child});
    setImmediate(()=>{
      if(file.includes('cyinstall-ui')) child.emit('spawn');
      else {child.stdout.write(JSON.stringify({v:1,type:'result',code:0,status:'up_to_date'})+'\n');child.emit('close',0);}
    });return child;
  };
  const adapter=new CyInstaller({installationRoot:f.root,packaged:true,spawnProcess});
  assert.equal(adapter.getState().portable, true);
  await adapter.startup();await adapter.confirm();await adapter.check({auto:true});
  assert.deepEqual(calls[2].args, ['--json','check','--auto']);
  await adapter.openWindow({pid:73,locale:'fr'});
  assert.deepEqual(calls[3].args,['update','ui','--wait-pid','73','--relaunch','--lang','fr']);
  for(const call of calls){assert.equal(call.options.cwd,f.engine);assert.ok(call.file.startsWith(f.engine+path.sep));assert.equal(call.args.includes('--app'),false);}
  calls[3].child.emit('exit',0);await adapter.check();
});

test('a damaged extracted copy with its portable updater never falls back to an installed profile', t => {
  const f=fixture(t);
  fs.writeFileSync(path.join(f.root, process.platform === 'win32' ? 'CyInstallerUpdate.exe' : 'CyInstallerUpdate'), 'standalone updater fixture');
  fs.unlinkSync(path.join(f.engine, 'portable.json'));
  fs.unlinkSync(path.join(f.engine, 'app-install.json'));
  assert.throws(() => readPortableLayout(f.root));
  assert.equal(fs.existsSync(path.join(f.root, 'UserData')), false);
});

test('ordinary installed and development copies do not acquire portable storage', t => {
  const f=fixture(t);
  assert.equal(readPortableLayout(f.root,{packaged:false}),null);
  fs.unlinkSync(path.join(f.engine,'portable.json'));
  f.write('app-install.json',{...f.info,portable:false,install_dir:f.root,paths:{config:path.join(f.task,'normal-profile'),data:path.join(f.task,'normal-profile')}});
  assert.equal(readPortableLayout(f.root),null);
  assert.equal(new CyInstaller({installationRoot:f.root,packaged:true}).getState().mode,'managed');
});
