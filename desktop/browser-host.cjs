const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { randomBytes, randomUUID, createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { CyInstaller } = require('./cyinstaller.cjs');
const { readPortableLayout, encodeSaveDirectory, decodeSaveDirectory } = require('./portable-layout.cjs');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2' };
const MAX_JSON = 256 * 1024 * 1024;
const missing = error => { if (error.code !== 'ENOENT') throw error; return null; };
function filename(value) { const name = path.basename(String(value || 'CyAnnota.cyannota')).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^\.+/, '').slice(0, 180); return name || 'CyAnnota.cyannota'; }
function within(root, file) { const rel = path.relative(root, file); return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel); }
async function jsonBody(request, limit = MAX_JSON) {
  const chunks = []; let length = 0;
  for await (const chunk of request) { length += chunk.length; if (length > limit) throw new Error('Request is too large.'); chunks.push(chunk); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}
async function atomicJson(file, value) {
  const temporary = file + '.' + randomUUID() + '.tmp';
  try { await fs.writeFile(temporary, JSON.stringify(value)); await fs.rename(temporary, file); }
  catch (error) { await fs.rm(temporary, { force: true }); throw error; }
}
function openBrowser(url, start = spawn) {
  const command = process.env.CYANNOTA_BROWSER || 'xdg-open';
  const child = start(command, [url], { shell: false, detached: true, stdio: 'ignore', windowsHide: true });
  child.on('error', error => console.error('Open this local address in a browser / Ouvrez cette adresse locale dans un navigateur: ' + url + '\n' + error.message));
  child.on('exit', code => { if (code) console.error('No browser opened. Local address / Adresse locale: ' + url); });
  child.unref(); return child;
}

function storagePaths({ portable, installation, storage, platform = process.platform, env = process.env, home = os.homedir() } = {}) {
  // Machine registration belongs to the installing user; other Linux users use their own XDG profile.
  const registered = platform === 'linux' && installation?.scope === 'machine' ? null : installation?.paths;
  return {
    config: storage?.config || portable?.paths.config || registered?.config || path.join(env.XDG_CONFIG_HOME || path.join(home, '.config'), 'cyannota-desktop'),
    cache: storage?.cache || portable?.paths.cache || (platform === 'linux' ? null : registered?.cache) || path.join(env.XDG_CACHE_HOME || path.join(home, '.cache'), 'cyannota-desktop'),
    data: storage?.data || portable?.paths.data || path.join(home, 'Downloads'),
  };
}

async function claimProfile(directory) {
  // Publish our claim before inspecting peers: simultaneous launches cannot both own the checkpoint.
  const locks = path.join(directory, 'hosts'); await fs.mkdir(locks, { recursive: true });
  const file = path.join(locks, process.pid + '-' + randomUUID() + '.json');
  await fs.writeFile(file, JSON.stringify({ pid: process.pid }), { flag: 'wx', mode: 0o600 });
  try {
    for (const name of await fs.readdir(locks)) {
      const peer = path.join(locks, name); if (peer === file) continue;
      const pid = Number(name.split('-')[0]); if (!Number.isSafeInteger(pid) || pid <= 0) continue;
      let alive = true;
      try { process.kill(pid, 0); } catch (error) { if (error.code === 'ESRCH') alive = false; }
      if (alive) throw new Error('CyAnnota is already using this profile. Return to its open editor. / CyAnnota utilise déjà ce profil. Revenez à son éditeur ouvert.');
      await fs.rm(peer, { force: true });
    }
    return () => fs.rm(file, { force: true });
  } catch (error) { await fs.rm(file, { force: true }); throw error; }
}

async function createBrowserHost({ root, args = [], rendererRoot, storage, updater: suppliedUpdater, clientFile, pid = process.pid } = {}) {
  root = await fs.realpath(root);
  const portable = storage ? null : readPortableLayout(root);
  const updater = suppliedUpdater || new CyInstaller({ installationRoot: root, packaged: true, portableLayout: portable });
  const { config, cache, data } = storagePaths({ portable, installation: updater.installation, storage });
  const workspaceDirectory = path.join(cache, 'browser-workspace');
  const blobs = path.join(workspaceDirectory, 'blobs');
  const temporary = path.join(workspaceDirectory, 'tmp');
  for (const directory of [config, data, blobs, temporary, ...(portable ? Object.values(portable.paths) : [])]) await fs.mkdir(directory, { recursive: true });
  const staticRoot = await fs.realpath(rendererRoot || path.join(root, 'resources', 'app.asar.unpacked', 'dist', 'renderer'));
  const script = await fs.readFile(clientFile || path.join(__dirname, 'browser-bridge.js'), 'utf8');
  const preferencesFile = path.join(config, 'desktop-preferences.json');
  const checkpointFile = path.join(workspaceDirectory, 'workspace.json');
  const saved = await fs.readFile(preferencesFile, 'utf8').then(JSON.parse).catch(missing) || {};
  let saveDirectory = decodeSaveDirectory(portable, saved);
  if (!saveDirectory || !path.isAbsolute(saveDirectory) || !await fs.stat(saveDirectory).then(stat => stat.isDirectory()).catch(() => false)) saveDirectory = data;
  const token = randomBytes(32).toString('hex');
  const prefix = '/session/' + token + '/';
  const saves = new Map();
  const initialFiles = [];
  for (const arg of args) {
    if (arg.startsWith('-') || !/\.(?:cyannota|zip|png|jpe?g|webp|gif|mp4|webm|ogg|mov|m4v|glb|gltf|fbx|obj|usd|usda|usdc|usdz|blend)$/i.test(arg)) continue;
    const file = await fs.realpath(path.resolve(arg)).catch(missing);
    if (file && (await fs.stat(file)).isFile()) initialFiles.push({ id: randomUUID(), file, name: path.basename(file) });
  }
  const releaseProfile = await claimProfile(workspaceDirectory);
  const from = args.indexOf('--cy-updated-from');
  const updatedFrom = from >= 0 ? args[from + 1] : undefined;
  let origin, ready = false, closing = null, exitTimer, lastHeartbeat = Date.now(), expired = false;
  const startup = updater.startup().catch(error => { updater.setState?.({ status: 'error', error: error.message }); return {}; });
  const api = { url: '', onExit: null };
  const sendJson = (response, value, status = 200) => { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); response.end(JSON.stringify(value)); };
  const pending = async input => {
    const item = saves.get(input.token);
    if (!item) throw new Error('Unknown or expired save operation.');
    return item;
  };
  async function stop() {
    expired = true; clearInterval(watchdog); clearTimeout(exitTimer);
    for (const item of saves.values()) { await item.handle?.close().catch(() => {}); await fs.rm(item.temp, { force: true }); }
    saves.clear();
    const stopped = new Promise(resolve => server.close(resolve));
    server.closeIdleConnections?.();
    await stopped;
    await releaseProfile();
    api.onExit?.();
  }
  const server = http.createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store'); response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      if (expired || request.headers.host !== new URL(origin).host || (request.headers.origin && request.headers.origin !== origin)) return sendJson(response, { error: 'Origin refused.' }, 403);
      const url = new URL(request.url, origin);
      if (!url.pathname.startsWith(prefix)) return sendJson(response, { error: 'Session required.' }, 403);
      const route = decodeURIComponent(url.pathname.slice(prefix.length));
      if (route === 'host-bridge.js' && request.method === 'GET') { response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }); return response.end(script); }
      if (route.startsWith('api/')) {
        const endpoint = route.slice(4);
        if (endpoint.startsWith('blob/')) {
          const id = endpoint.slice(5); if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('Invalid blob identifier.');
          const file = path.join(blobs, id);
          if (request.method === 'GET') { const bytes = await fs.readFile(file); response.writeHead(200, { 'Content-Type': 'application/octet-stream' }); return response.end(bytes); }
          if (request.method !== 'PUT') return sendJson(response, { error: 'Method refused.' }, 405);
          const name = path.join(temporary, randomUUID()); const handle = await fs.open(name, 'wx');
          let total = 0; const hash = createHash('sha256');
          try {
            for await (const chunk of request) { total += chunk.length; if (total > 4 * 1024 ** 3) throw new Error('Media is too large.'); hash.update(chunk); await handle.writeFile(chunk); }
            await handle.sync(); await handle.close();
            if (hash.digest('hex') !== id) throw new Error('Media checksum mismatch.');
            await fs.copyFile(name, file, require('node:fs').constants.COPYFILE_EXCL).catch(error => { if (error.code !== 'EEXIST') throw error; });
            await fs.rm(name, { force: true }); sendJson(response, { stored: true });
          } catch (error) { await handle.close().catch(() => {}); await fs.rm(name, { force: true }); throw error; }
          return;
        }
        if (endpoint.startsWith('open/')) {
          if (request.method !== 'GET') return sendJson(response, {}, 405);
          const entry = initialFiles.find(file => file.id === endpoint.slice(5)); if (!entry) return sendJson(response, {}, 404);
          const bytes = await fs.readFile(entry.file); response.writeHead(200, { 'Content-Type': 'application/octet-stream' }); return response.end(bytes);
        }
        if (request.method !== 'POST') return sendJson(response, { error: 'Method refused.' }, 405);
        const input = await jsonBody(request, endpoint === 'workspace-write' ? MAX_JSON : 3 * 1024 * 1024);
        switch (endpoint) {
          case 'heartbeat': lastHeartbeat = Date.now(); return sendJson(response, { state: updater.getState(), close: closing?.token, ready });
          case 'close-request':
            response.setHeader('Connection', 'close');
            response.once('finish', () => { void api.requestClose().catch(error => console.error(error.message)); });
            return sendJson(response, { requested: true });
          case 'state': return sendJson(response, updater.getState());
          case 'check': return sendJson(response, await updater.check());
          case 'update': return sendJson(response, await updater.openWindow({ locale: input.locale, pid }));
          case 'ready': {
            if (ready) return sendJson(response, { updatedFrom, updater: updater.getState() });
            const result = await startup;
            if (result.code === 103) {
              await updater.openWindow({ rollback: true, pid });
              response.setHeader('Connection', 'close');
              response.once('finish', () => { void stop(); });
              return sendJson(response, { recovery: true, updater: updater.getState() });
            }
            await updater.confirm(); ready = true;
            void updater.check({ auto: true }).catch(() => {});
            return sendJson(response, { updatedFrom, updater: updater.getState() });
          }
          case 'workspace-read': return sendJson(response, await fs.readFile(checkpointFile, 'utf8').then(JSON.parse).catch(missing));
          case 'workspace-write': {
            if (!input || input.version !== 1 || !Array.isArray(input.tabs)) throw new Error('Invalid workspace checkpoint.');
            await atomicJson(checkpointFile, input); return sendJson(response, { saved: true });
          }
          case 'open-files': return sendJson(response, initialFiles.splice(0).map(entry => { initialFiles.push(entry); return { id: entry.id, name: entry.name }; }));
          case 'save-info': return sendJson(response, { directory: saveDirectory });
          case 'save-choose': {
            const name = filename(input.name), saveToken = randomUUID();
            saves.set(saveToken, { name, temp: path.join(temporary, saveToken), bytes: 0, created: Date.now() });
            return sendJson(response, { canceled: false, token: saveToken, fileName: name, renamed: false });
          }
          case 'save-begin': { const item = await pending(input); if (item.handle) throw new Error('Save already started.'); item.handle = await fs.open(item.temp, 'wx'); return sendJson(response, { started: true }); }
          case 'save-chunk': {
            const item = await pending(input); if (!item.handle || typeof input.base64 !== 'string' || !input.base64.length || input.base64.length > 2 * 1024 * 1024 || input.base64.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)) throw new Error('Invalid save chunk.');
            const bytes = Buffer.from(input.base64, 'base64'); await item.handle.writeFile(bytes); item.bytes += bytes.length; return sendJson(response, { written: bytes.length });
          }
          case 'save-finish': {
            const item = await pending(input); if (!item.handle || !item.bytes) throw new Error('No file has been written.');
            await item.handle.sync(); await item.handle.close(); item.handle = null;
            let suffix = 0, target, finalName;
            while (true) {
              const ext = path.extname(item.name); finalName = suffix ? item.name.slice(0, -ext.length || undefined) + ' (' + suffix + ')' + ext : item.name;
              target = path.join(saveDirectory, finalName);
              try { await fs.copyFile(item.temp, target, require('node:fs').constants.COPYFILE_EXCL); break; }
              catch (error) { if (error.code !== 'EEXIST') throw error; suffix++; }
            }
            await fs.rm(item.temp, { force: true }); saves.delete(input.token);
            await atomicJson(preferencesFile, { ...saved, ...encodeSaveDirectory(portable, saveDirectory) });
            return sendJson(response, { saved: true, bytesWritten: item.bytes, copied: false, fileName: finalName, renamed: suffix > 0,
              ...(input.copyToClipboard ? { copyError: 'File clipboard is unavailable in browser mode. The archive has been saved. / Le presse-papiers de fichiers est indisponible en mode navigateur. L’archive est enregistrée.' } : {}) });
          }
          case 'save-abort': { const item = saves.get(input.token); if (item) { await item.handle?.close(); await fs.rm(item.temp, { force: true }); saves.delete(input.token); } return sendJson(response, { aborted: true }); }
          case 'close-result': {
            if (closing?.token !== input.token) throw new Error('No matching close request.');
            const done = closing; closing = null; clearTimeout(done.timer);
            if (input.success === true) { sendJson(response, { closed: true }); done.resolve(); exitTimer = setTimeout(() => void stop(), 150); }
            else { sendJson(response, { closed: false }); done.reject(new Error(input.error || 'The workspace could not be saved.')); }
            return;
          }
          default: return sendJson(response, { error: 'Unknown operation.' }, 404);
        }
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, {}, 405);
      const candidate = path.resolve(staticRoot, route || 'index.html');
      if (!within(staticRoot, candidate)) return sendJson(response, {}, 403);
      const file = await fs.realpath(candidate).catch(missing);
      if (!file || !within(staticRoot, file) || !(await fs.stat(file)).isFile()) return sendJson(response, {}, 404);
      let content = await fs.readFile(file);
      if (file === path.join(staticRoot, 'index.html')) content = Buffer.from(content.toString('utf8').replace('<head>', '<head><script src="./host-bridge.js"></script>'));
      response.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) { if (!response.headersSent) sendJson(response, { error: error.message }, 400); else response.destroy(); }
  });
  try { await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); }); }
  catch (error) { await releaseProfile(); throw error; }
  origin = 'http://127.0.0.1:' + server.address().port;
  api.url = origin + prefix + 'index.html';
  api.requestClose = async () => {
    if (closing) return;
    if (!ready) { await stop(); return; }
    return new Promise((resolve, reject) => {
      const closeToken = randomUUID();
      const timer = setTimeout(() => { closing = null; reject(new Error('The browser did not confirm saving. CyAnnota remains open. / Le navigateur n’a pas confirmé la sauvegarde. CyAnnota reste ouvert.')); }, 30000);
      closing = { token: closeToken, resolve, reject, timer };
    });
  };
  api.stop = stop;
  const watchdog = setInterval(() => {
    const now = Date.now();
    for (const [key, item] of saves) if (!item.handle && now - item.created > 10 * 60 * 1000) saves.delete(key);
    // A suspended/background browser must not cause an unacknowledged workspace shutdown.
  }, 15000);
  return api;
}
module.exports = { createBrowserHost, openBrowser, filename, storagePaths };
