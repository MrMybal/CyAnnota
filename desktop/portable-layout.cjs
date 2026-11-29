const fs = require('node:fs');
const path = require('node:path');

const APP_ID = 'com.cyberalien.cyannota';
const DEFAULT_PATHS = { config: 'UserData/config', data: 'UserData/data', cache: 'UserData/cache', logs: 'UserData/logs' };

function exists(file) {
  try { fs.lstatSync(file); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== '' && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

function resolveLocalPath(root, relative, { engine = false } = {}) {
  if (typeof relative !== 'string' || !relative || /[\\:{}*?"<>|\x00-\x1f]/.test(relative) || relative.startsWith('/') ||
      relative.split('/').some(part => !part || part === '.' || part === '..' || /[. ]$/.test(part)) ||
      (!engine && /^(?:_cyinstall|_hooks|CyInstallerUpdate(?:\.exe)?)(?:\/|$)/i.test(relative))) {
    throw new Error('Invalid portable path: ' + String(relative));
  }
  const realRoot = fs.realpathSync(root);
  let target = realRoot;
  // Check each existing ancestor, including junctions and dangling symlinks.
  for (const part of relative.split('/')) {
    target = path.join(target, part);
    if (exists(target)) target = fs.realpathSync(target);
    if (!inside(realRoot, target)) throw new Error('Portable path escapes its application folder: ' + relative);
  }
  return target;
}

function readPortableLayout(installationRoot, { packaged = true, platform = process.platform } = {}) {
  if (!packaged) return null;
  const root = fs.realpathSync(installationRoot);
  const markerFile = path.join(root, '_cyinstall', 'portable.json');
  const infoFile = path.join(root, '_cyinstall', 'app-install.json');
  let info;
  try { info = JSON.parse(fs.readFileSync(infoFile, 'utf8')); } catch { /* A marker still makes invalid portable state fatal. */ }
  const engineFolder = path.join(root, '_cyinstall');
  if (exists(engineFolder)) resolveLocalPath(root, '_cyinstall', { engine: true });
  const launcher = path.join(root, platform === 'win32' ? 'CyInstallerUpdate.exe' : 'CyInstallerUpdate');
  // An extracted managed portable copy may have lost both metadata files.
  // Its standalone updater still identifies it; never switch that copy to AppData.
  if (!exists(markerFile) && info?.portable !== true && !exists(launcher)) return null;
  const read = name => JSON.parse(fs.readFileSync(resolveLocalPath(root, '_cyinstall/' + name, { engine: true }), 'utf8'));
  const marker = read('portable.json');
  info = read('app-install.json');
  const manifest = read('cyinstaller.json');
  const enabled = platform === 'win32' ? manifest.portable?.windows : platform === 'linux' ? manifest.portable?.linux : false;
  if (marker.portable_format !== 1 || marker.app_id !== APP_ID || info.app_id !== APP_ID || manifest.app?.id !== APP_ID ||
      info.schema_version !== 1 || info.portable !== true || info.install_dir !== '.' || info.scope !== 'user' || !enabled ||
      !Array.isArray(info.paths?.extra || []) || info.paths?.extra?.length) {
    throw new Error('The CyInstaller portable marker, receipt and application manifest do not match this copy.');
  }
  const paths = {};
  for (const [key, fallback] of Object.entries(DEFAULT_PATHS)) {
    const declared = manifest.portable[key] || fallback;
    if (info.paths?.[key] !== declared) throw new Error('Portable ' + key + ' differs from its manifest.');
    paths[key] = resolveLocalPath(root, declared);
  }
  const suffix = platform === 'win32' ? '.exe' : '';
  for (const name of ['cyinstall', 'cyinstall-ui']) {
    const file = resolveLocalPath(root, '_cyinstall/' + name + suffix, { engine: true });
    if (!fs.statSync(file).isFile()) throw new Error('The portable CyInstaller engine is incomplete.');
  }
  return { root, paths, installation: { ...info, install_dir: root, paths: { ...info.paths, ...paths } } };
}

function configurePortableStorage(app, layout) {
  const paths = {};
  // Recheck before creating/writing folders, after metadata validation.
  for (const [name, full] of Object.entries(layout.paths)) {
    const relative = path.relative(layout.root, full).split(path.sep).join('/');
    paths[name] = resolveLocalPath(layout.root, relative);
    fs.mkdirSync(paths[name], { recursive: true });
  }
  const temporary = resolveLocalPath(layout.root, path.relative(layout.root, path.join(paths.cache, 'tmp')).split(path.sep).join('/'));
  const crashes = resolveLocalPath(layout.root, path.relative(layout.root, path.join(paths.cache, 'CrashDumps')).split(path.sep).join('/'));
  fs.mkdirSync(temporary, { recursive: true });
  fs.mkdirSync(crashes, { recursive: true });
  app.setPath('userData', paths.config);
  app.setPath('sessionData', paths.cache);
  app.setPath('logs', paths.logs);
  app.setPath('temp', temporary);
  app.setPath('crashDumps', crashes);
  app.setPath('downloads', paths.data);
}

function encodeSaveDirectory(layout, directory) {
  if (layout && inside(layout.root, directory)) {
    const relative = path.relative(layout.root, directory).split(path.sep).join('/');
    resolveLocalPath(layout.root, relative);
    return { lastSaveDirectory: relative, lastSaveDirectoryRelative: true };
  }
  return { lastSaveDirectory: directory };
}

function decodeSaveDirectory(layout, preferences) {
  if (preferences?.lastSaveDirectoryRelative) {
    if (!layout) return null;
    return resolveLocalPath(layout.root, preferences.lastSaveDirectory);
  }
  return preferences?.lastSaveDirectory;
}

module.exports = { APP_ID, DEFAULT_PATHS, resolveLocalPath, readPortableLayout, configurePortableStorage, encodeSaveDirectory, decodeSaveDirectory };
