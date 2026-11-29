const { test } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { documentationUrl, createDocumentationHelp } = require('../documentation.cjs');

const root = path.join(os.tmpdir(), 'CyAnnota help é #');
const origins = ['cyannota://app', 'http://127.0.0.1:5174'];

test('contextual help encodes the installed file path and keeps language/page/anchor', () => {
  const result = new URL(documentationUrl('cyannota://app/Documentation/Documentation.html#/fr/videos/timeline', root, origins));
  assert.equal(result.protocol, 'file:');
  assert.equal(fileURLToPath(result), path.join(root, 'Documentation', 'Documentation.html'));
  assert.equal(result.hash, '#/fr/videos/timeline');
  assert.match(result.href, /%23/);
});

test('only the exact local app/manual address is accepted', () => {
  for (const url of [
    'cyannota://other/Documentation/Documentation.html',
    'https://app/Documentation/Documentation.html',
    'http://127.0.0.1:5175/Documentation/Documentation.html',
    'http://user:pass@127.0.0.1:5174/Documentation/Documentation.html',
    'cyannota://app/Documentation/other.html',
    'cyannota://app/Documentation/Documentation.html?file=other',
    'file:///etc/passwd',
  ]) assert.equal(documentationUrl(url, root, origins), null, url);
});

test('unknown fragments fall back to the documented home route', () => {
  assert.equal(new URL(documentationUrl('cyannota://app/Documentation/Documentation.html#/de/arbitrary', root, origins)).hash, '#/en/overview');
});

test('help uses a separate sandboxed window, reuses it and blocks other local navigation', async () => {
  const windows = [], external = [];
  class Window {
    constructor(options) {
      this.options = options; this.handlers = {}; this.loaded = [];
      this.webContents = {
        setWindowOpenHandler: fn => { this.popup = fn; },
        on: (name, fn) => { this.handlers[name] = fn; },
      };
      windows.push(this);
    }
    on() {}
    isDestroyed() { return false; }
    loadURL(url) { this.loaded.push(url); return Promise.resolve(); }
    show() {}
    focus() {}
  }
  const open = createDocumentationHelp({ app: { isPackaged: false }, BrowserWindow: Window,
    shell: { openExternal: async url => { external.push(url); } },
    dialog: { showMessageBox: async () => assert.fail('Unexpected load failure') },
  }, origins[1], origins[0]);
  assert.equal(open('http://127.0.0.1:5174/Documentation/Documentation.html#/en/images'), true);
  assert.equal(open('http://127.0.0.1:5174/Documentation/Documentation.html#/fr/models'), true);
  assert.equal(windows.length, 1);
  const win = windows[0];
  assert.equal(win.options.webPreferences.sandbox, true);
  assert.equal(win.options.webPreferences.nodeIntegration, false);
  assert.equal(win.options.webPreferences.preload, undefined);
  assert.match(win.loaded[1], /#\/fr\/models$/);
  let prevented = false;
  win.handlers['will-navigate']({ preventDefault: () => { prevented = true; } }, 'file:///etc/passwd');
  assert.equal(prevented, true);
  assert.deepEqual(win.popup({ url: 'https://github.com/MrMybal/CyAnnota' }), { action: 'deny' });
  assert.equal(external.length, 1);
  await Promise.resolve();
});
