// Used only by scripts/test-cyinstaller-e2e.py against its isolated installation.
const path = require('node:path');
const fs = require('node:fs');
const { spawn, spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const WebSocket = require('ws');
const JSZip = require('jszip');

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, item, i, list) => i % 2 ? pairs : [...pairs, [item, list[i + 1]]], []));
const port = Number(args['--port'] || 9350);
const mode = args['--mode'];
let child, socket, sequence = 0;
const requests = new Map();
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function call(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => requests.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result?.value;
}
async function connect() {
  for (let attempt = 0; attempt < 160; attempt++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = targets.find(target => target.type === 'page' && target.url.startsWith('cyannota://app'));
      if (page) {
        socket = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { socket.once('open', resolve); socket.once('error', reject); });
        socket.on('message', raw => {
          const message = JSON.parse(raw.toString());
          const request = requests.get(message.id);
          if (!request) return;
          requests.delete(message.id);
          if (message.error) request.reject(new Error(message.error.message)); else request.resolve(message.result);
        });
        return;
      }
    } catch { /* Wait for the isolated application's renderer. */ }
    await delay(250);
  }
  throw new Error('The isolated CyAnnota renderer did not start.');
}
async function waitFor(expression) {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (await evaluate(expression)) return;
    await delay(200);
  }
  throw new Error('Renderer did not reach its expected state: ' + expression);
}
function triangleGlb() {
  const data = Buffer.alloc(36);
  [-1, -1, 0, 1, -1, 0, 0, 1, 0].forEach((value, index) => data.writeFloatLE(value, index * 4));
  const json = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], buffers: [{ byteLength: 36 }], bufferViews: [{ buffer: 0, byteLength: 36 }], accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [-1, -1, 0], max: [1, 1, 0] }] });
  const padded = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4, ' '));
  const header = Buffer.alloc(20); header.write('glTF'); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + padded.length + data.length, 8); header.writeUInt32LE(padded.length, 12); header.write('JSON', 16);
  const bin = Buffer.alloc(8); bin.writeUInt32LE(36); bin.write('BIN\0', 4);
  return Buffer.concat([header, padded, bin, data]);
}
async function seedWorkspace() {
  const image = await evaluate(`(()=>{const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.fillStyle='#15252e';x.fillRect(0,0,640,360);x.fillStyle='#ff5c49';x.fillRect(40,50,220,70);x.fillStyle='white';x.font='30px sans-serif';x.fillText('CyAnnota Linux test',40,170);return c.toDataURL('image/png')})()`);
  const zip = new JSZip();
  const tabs = Array.from({ length: 8 }, (_, i) => ({ id: `image-${i + 1}`, label: `Test capture ${i + 1}`, kind: 'image',
    project: { version: 1, title: `Capture ${i + 1}`, globalInstructions: `Distinct message ${i + 1}`, image: { name: `capture-${i + 1}.png`, src: image },
      layers: [{ id: 'ui', name: 'UI', visible: true, color: '#ff5c49' }], annotations: [{ id: `frame-${i + 1}`, type: 'frame', x: 0, y: 0, w: 1, h: 1, color: '#ff5c49', layerId: 'ui', category: 'modifier', description: `Frame message ${i + 1}`, references: [], createdAt: i }] } }));
  const videoProject = { version: 1, kind: 'video', title: 'Video test', videoName: 'test.mp4', videoType: 'video/mp4', duration: .4,
    sourcePath: 'media/test.mp4', generalInstructions: 'Video message', annotations: [{ id: 'timed', type: 'note', start: 0, end: .3, x: 1, y: 1, color: '#ff5c49', message: 'Temporal instruction' }],
    frameStops: [{ id: 'stop', time: .2, frameIndex: 1, imageData: image, annotations: [{ id: 'still', type: 'note', start: .2, end: .2, x: 1, y: 1, color: '#ff5c49', message: 'Still-only message' }] }] };
  // Blob storage is the recovery contract; decoding compatibility is tested separately.
  zip.file('tabs/09-video/media/test.mp4', Buffer.from('Synthetic media bytes for workspace persistence'));
  tabs.push({ id: 'video', label: 'Video test', kind: 'video', sourcePath: 'tabs/09-video/media/test.mp4', project: videoProject });
  zip.file('tabs/10-model/model.glb', triangleGlb());
  tabs.push({ id: 'model', label: 'Model test', kind: 'model', sourcePath: 'tabs/10-model/model.glb', convertedPath: 'tabs/10-model/model.glb',
    project: { version: 1, kind: 'model', title: 'Model test', modelName: 'model.glb', modelType: 'model/gltf-binary', sourcePath: 'model.glb', convertedPath: 'model.glb',
      generalInstructions: 'Model message', annotations: [{ id: 'paint', action: 'modify', color: '#ffb84d', targetColor: '', description: 'Mesh request', points: [], radius: .05,
        camera: { referenceMesh: 'model-root', position: [4, 3, 6], target: [0, 0, 0], up: [0, 1, 0], fov: 42 }, createdAt: 0 }], viewpoints: [] } });
  zip.file('workspace.cyannota.json', JSON.stringify({ workspaceVersion: 2, locale: 'en', workspaceInstructions: 'Workspace-wide message', activeTabId: 'image-8', tabs }));
  const bytes = await zip.generateAsync({ type: 'base64' });
  await evaluate(`(()=>{const input=document.querySelector('input[type="file"][accept*=".cyannota"]');const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob(${JSON.stringify(bytes)}), c=>c.charCodeAt(0))],'test.cyannota',{type:'application/zip'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true;})()`);
  await waitFor(`document.querySelectorAll('.board-tab').length===10`);
}
async function verifyCheckpoint() {
  const stored = await evaluate(`(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('annota-local',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});const saved=await new Promise((resolve,reject)=>{const r=db.transaction('projects').objectStore('projects').get('desktop-workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();if(!saved)return null;return {tabs:saved.tabs.length,messages:saved.tabs.filter(t=>t.kind==='image').map(t=>t.project.globalInstructions),frameMessages:saved.tabs.filter(t=>t.kind==='image').map(t=>t.project.annotations[0]?.description),workspace:saved.workspaceInstructions,videoBytes:saved.tabs.find(t=>t.kind==='video').file.size,stopMessage:saved.tabs.find(t=>t.kind==='video').project.frameStops[0].annotations[0].message,modelBytes:saved.tabs.find(t=>t.kind==='model').convertedFile.size,modelMessage:saved.tabs.find(t=>t.kind==='model').project.generalInstructions};})()`);
  assert.equal(stored.tabs, 10);
  assert.deepEqual(stored.messages, Array.from({ length: 8 }, (_, i) => `Distinct message ${i + 1}`));
  assert.deepEqual(stored.frameMessages, Array.from({ length: 8 }, (_, i) => `Frame message ${i + 1}`));
  assert.equal(stored.workspace, 'Workspace-wide message');
  assert.equal(stored.stopMessage, 'Still-only message');
  assert.equal(stored.modelMessage, 'Model message');
  assert(stored.videoBytes > 0 && stored.modelBytes > 0);
  return stored;
}
async function functionalChecks() {
  await waitFor(`document.querySelectorAll('.board-tab').length===10`);
  await evaluate(`document.querySelectorAll('.board-tab-main')[9].click();true`);
  await waitFor(`(()=>{const n=document.querySelector('.model-stage-status')?.textContent||'';return n.includes('Model ready')||n.includes('3D rendering is unavailable')})()`);
  const graphics = await evaluate(`document.querySelector('.model-stage-status').textContent`);
  if (args['--software-gl']) assert(graphics.includes('Model ready'), graphics);
  console.log(graphics.includes('Model ready') ? 'OK: GLB loads in the sandboxed WebGL viewer.' : 'OK: missing WebGL displays an actionable message while keeping the editor accessible.');
  if (args['--screenshot']) {
    const shot = await call('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(args['--screenshot'] + '.model.png', Buffer.from(shot.data, 'base64'));
  }
  const media = await evaluate(`(async()=>{const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d');x.fillStyle='#ff5c49';x.fillRect(0,0,320,180);const png=c.toDataURL('image/png');const stream=c.captureStream(10);const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'});const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);const finished=new Promise(resolve=>recorder.onstop=resolve);recorder.start();for(let n=0;n<5;n++){x.fillStyle=n%2?'#15252e':'#ff5c49';x.fillRect(0,0,320,180);await new Promise(r=>setTimeout(r,100));}recorder.stop();await finished;stream.getTracks().forEach(t=>t.stop());const clip=await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(new Blob(chunks,{type:'video/webm'}))});return{png,clip}})()`);
  const importClip = `(()=>{const input=document.querySelector('input[type=file][accept*="video/mp4"]');const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob(${JSON.stringify(media.clip.split(',')[1])}),c=>c.charCodeAt(0))],'linux-validation.webm',{type:'video/webm'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true;})()`;
  await evaluate(importClip);
  await waitFor(`document.querySelector('video')?.readyState>=2`);
  await evaluate(`document.querySelector('video').play().then(()=>true)`);
  await delay(300);
  const video = await evaluate(`(()=>{const v=document.querySelector('video');v.pause();return {width:v.videoWidth,height:v.videoHeight,time:v.currentTime}})()`);
  assert.equal(video.width, 320); assert.equal(video.height, 180); assert(video.time > 0);
  console.log('OK: local WebM imports, decodes and plays.');
  const zip = new JSZip(); zip.file('validation.txt', 'CyAnnota Linux native file IO');
  const bytes = await zip.generateAsync({ type: 'base64' });
  const copied = await evaluate(`(async()=>{const d=window.cyAnnotaDesktop;const p=await d.prepareClipboardFile({name:'linux-validation.zip'});await d.beginSaveFile({token:p.token});await d.writeSaveChunk({token:p.token,base64:${JSON.stringify(bytes)}});const result=await d.finishClipboardFile({token:p.token});const files=await d.readClipboardFiles();return{copied:result.copied,name:files[0]?.name,size:files[0]?.bytes.byteLength}})()`);
  assert.equal(copied.copied, true); assert.equal(copied.name, 'linux-validation.zip'); assert.equal(copied.size, Buffer.from(bytes, 'base64').length);
  console.log('OK: native ZIP clipboard copy and file import round-trip.');
  if (args['--save-path']) {
    const requestedName = path.parse(args['--save-path']).name + '-' + Date.now() + '.zip';
    const choice = evaluate(`window.cyAnnotaDesktop.chooseSaveFile({name:${JSON.stringify(requestedName)}})`);
    await delay(500);
    const windowSearch = spawnSync('xdotool', ['search', '--sync', '--onlyvisible', '--name', 'Enregistrer avec CyAnnota'], { encoding: 'utf8', timeout: 12000 });
    assert.equal(windowSearch.status, 0, windowSearch.stderr);
    const id = windowSearch.stdout.trim().split('\n').at(-1);
    spawnSync('xdotool', ['windowfocus', '--sync', id]);
    // Accept the native dialog's remembered/default directory, then verify the
    // actual selection recorded by the application rather than guessing a path.
    spawnSync('xdotool', ['key', '--clearmodifiers', 'alt+s']);
    if (args['--screenshot']) {
      await delay(400);
      spawnSync('python3', ['-c', 'from PIL import ImageGrab; import os,sys; ImageGrab.grab(xdisplay=os.environ["DISPLAY"]).save(sys.argv[1])', args['--screenshot'] + '.native-dialog.png']);
    }
    const selected = await Promise.race([choice, delay(12000).then(() => { throw new Error('Native save dialog did not accept the selection.'); })]);
    assert.equal(selected.canceled, false);
    const saved = await evaluate(`(async()=>{const d=window.cyAnnotaDesktop;await d.beginSaveFile({token:${JSON.stringify(selected.token)}});await d.writeSaveChunk({token:${JSON.stringify(selected.token)},base64:${JSON.stringify(bytes)}});return d.finishSaveFile({token:${JSON.stringify(selected.token)},copyToClipboard:false})})()`);
    assert.equal(saved.saved, true);
    const config = process.env.XDG_CONFIG_HOME || path.join(require('node:os').homedir(), '.config');
    const preferences = JSON.parse(fs.readFileSync(path.join(config, 'cyannota-desktop/desktop-preferences.json'), 'utf8'));
    const written = path.join(preferences.lastSaveDirectory, saved.fileName);
    assert.deepEqual(fs.readFileSync(written), Buffer.from(bytes, 'base64'));
    console.log('OK: native GTK save dialog and written ZIP bytes.');
  }
}
async function main() {
  if (mode !== 'attach') child = spawn(args['--exe'], [`--remote-debugging-port=${port}`, ...(args['--software-gl'] ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])], { env: process.env, stdio: 'ignore' });
  await connect();
  await waitFor(`Boolean(window.cyAnnotaDesktop && document.querySelector('.brand-version'))`);
  await waitFor(`document.querySelector('.brand-version').textContent==='v${args['--version']}'`);
  const state = await evaluate('window.cyAnnotaDesktop.getUpdaterState()');
  assert.equal(state.mode, 'managed');
  await waitFor(`window.cyAnnotaDesktop.getUpdaterState().then(s=>!s.busy && s.status!=='idle')`);
  if (mode === 'functional') await functionalChecks();
  else if (mode === 'seed') await seedWorkspace();
  else {
    await waitFor(`document.querySelectorAll('.board-tab').length===10`);
    const checkpoint = await verifyCheckpoint();
    if (args['--updated-from']) assert.equal((await evaluate('window.cyAnnotaDesktop.rendererReady()')).updatedFrom, args['--updated-from']);
    console.log(JSON.stringify({ version: args['--version'], recovered: checkpoint }));
  }
  if (args['--screenshot']) {
    const shot = await call('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(args['--screenshot'], Buffer.from(shot.data, 'base64'));
  }
  if (args['--keep-open']) {
    if (child) child.unref();
    console.log(JSON.stringify({ keptOpen: true, pid: child?.pid || Number(args['--pid']) }));
    return;
  }
  const pid = child?.pid;
  await delay(250);
  // Exercise the native WM_CLOSE path used by CyInstaller, rather than a
  // script-owned window.close() from a debugger execution context.
  if (process.platform === 'linux') {
    const target = child?.pid || Number(args['--pid']);
    assert(Number.isSafeInteger(target) && target > 1, 'Provide the actual relaunched application PID.');
    assert.equal(fs.realpathSync('/proc/' + target + '/exe'), fs.realpathSync(args['--exe']));
    process.kill(target, 'SIGTERM');
  } else {
    const expectedPath = path.resolve(args['--exe']).replaceAll("'", "''");
    const close = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      `$target = @(Get-Process -Name CyAnnota | Where-Object { $_.Path -eq '${expectedPath}' -and $_.MainWindowHandle -ne 0 }); if ($target.Count -ne 1 -or !$target[0].CloseMainWindow()) { exit 1 }`],
      { windowsHide: true, encoding: 'utf8' });
    assert.equal(close.status, 0, close.stderr || 'The isolated application could not receive normal closure.');
  }
  if (child) await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Application did not close normally.')), 35000);
    child.once('exit', () => { clearTimeout(timer); resolve(); });
  });
  else {
    for (let attempt = 0; attempt < 150; attempt++) {
      try { await fetch(`http://127.0.0.1:${port}/json/list`); }
      catch { break; }
      await delay(100);
      if (attempt === 149) throw new Error('Relaunched application did not close normally.');
    }
  }
  if (mode === 'seed') console.log(JSON.stringify({ seeded: true, pid }));
}
main().catch(async error => {
  console.error(error.stack);
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      console.error(await evaluate(`document.body.innerText.slice(-2200)`));
      if (args['--screenshot']) {
        const shot = await Promise.race([call('Page.captureScreenshot', { format: 'png' }), delay(3000).then(() => { throw new Error('Screenshot unavailable'); })]);
        fs.writeFileSync(args['--screenshot'] + '.error.png', Buffer.from(shot.data, 'base64'));
      }
    } catch { /* The renderer may already have exited. */ }
  }
  process.exitCode = 1;
  if (child) child.kill('SIGKILL');
}).finally(() => { if (socket) socket.close(); });
