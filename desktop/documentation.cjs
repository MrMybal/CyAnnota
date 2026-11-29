const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');

const HELP_PATH = '/Documentation/Documentation.html';
const ROUTE = /^#\/(en|fr)\/(overview|quickstart|workspace|images|videos|models|sharing|integration|installation|troubleshooting)(?:\/[a-z0-9-]+)?$/;

function documentationUrl(rawUrl, root, origins) {
  try {
    const requested = new URL(rawUrl);
    // URL.origin is "null" for a custom scheme, so compare protocol and host too.
    const allowed = origins.some(origin => {
      const expected = new URL(origin);
      return requested.protocol === expected.protocol && requested.host === expected.host;
    });
    if (!allowed || requested.pathname !== HELP_PATH || requested.search || requested.username || requested.password) return null;
    const target = pathToFileURL(path.join(root, 'Documentation', 'Documentation.html'));
    target.hash = ROUTE.test(requested.hash) ? requested.hash : '/en/overview';
    return target.href;
  } catch { return null; }
}

function createDocumentationHelp({ app, BrowserWindow, shell, dialog }, developmentOrigin, desktopOrigin) {
  let helpWindow = null;
  const root = app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..');
  return (rawUrl) => {
    const url = documentationUrl(rawUrl, root, [app.isPackaged ? desktopOrigin : developmentOrigin]);
    if (!url) return false;
    if (!helpWindow || helpWindow.isDestroyed()) {
      helpWindow = new BrowserWindow({
        title: 'CyAnnota · Documentation', width: 1120, height: 820, minWidth: 480, minHeight: 480,
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true },
      });
      const entry = fileURLToPath(url);
      helpWindow.webContents.setWindowOpenHandler(({ url: external }) => {
        if (external.startsWith('https://')) void shell.openExternal(external);
        return { action: 'deny' };
      });
      helpWindow.webContents.on('will-navigate', (event, destination) => {
        try { if (fileURLToPath(destination) === entry) return; } catch { /* Only the local manual may navigate here. */ }
        event.preventDefault();
        if (destination.startsWith('https://')) void shell.openExternal(destination);
      });
      helpWindow.on('closed', () => { helpWindow = null; });
    }
    const window = helpWindow;
    void window.loadURL(url).then(() => window.show()).catch(error => {
      if (window.isDestroyed()) return;
      void dialog.showMessageBox(window, {
        type: 'error', title: 'CyAnnota', buttons: ['OK'],
        message: 'Unable to open help / Impossible d’ouvrir l’aide',
        detail: `Keep Documentation.html and its DocData folder together. / Gardez Documentation.html avec son dossier DocData.\n\n${error.message}`,
      });
    });
    window.focus();
    return true;
  };
}

module.exports = { documentationUrl, createDocumentationHelp };
