const { contextBridge, ipcRenderer } = require('electron');

const openFileListeners = new Set();
const pendingOpenFileBatches = [];

ipcRenderer.on('cyannota:open-files', (_event, items) => {
  if (!Array.isArray(items) || !items.length) return;
  if (!openFileListeners.size) {
    pendingOpenFileBatches.push(items);
    return;
  }
  openFileListeners.forEach((listener) => listener(items));
});

contextBridge.exposeInMainWorld('cyAnnotaDesktop', {
  getUpdaterState: () => ipcRenderer.invoke('cyannota:updater-state'),
  checkForUpdates: () => ipcRenderer.invoke('cyannota:updater-check'),
  openUpdater: ({ locale } = {}) => ipcRenderer.invoke('cyannota:updater-open', { locale }),
  rendererReady: () => ipcRenderer.invoke('cyannota:renderer-ready'),
  onUpdaterState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('cyannota:updater-state', listener);
    return () => ipcRenderer.removeListener('cyannota:updater-state', listener);
  },
  onPrepareClose: (callback) => {
    const listener = async (_event, { token }) => {
      try {
        await callback();
        ipcRenderer.send('cyannota:close-prepared', { token, success: true });
      } catch (error) {
        ipcRenderer.send('cyannota:close-prepared', { token, success: false, error: String(error?.message || error) });
      }
    };
    ipcRenderer.on('cyannota:prepare-close', listener);
    return () => ipcRenderer.removeListener('cyannota:prepare-close', listener);
  },
  chooseSaveFile: ({ name }) =>
    ipcRenderer.invoke('cyannota:choose-save-file', { name }),
  prepareClipboardFile: ({ name }) =>
    ipcRenderer.invoke('cyannota:prepare-clipboard-file', { name }),
  readClipboardFiles: () =>
    ipcRenderer.invoke('cyannota:read-clipboard-files'),
  beginSaveFile: ({ token }) =>
    ipcRenderer.invoke('cyannota:begin-save-file', { token }),
  writeSaveChunk: ({ token, base64 }) =>
    ipcRenderer.invoke('cyannota:write-save-chunk', { token, base64 }),
  finishSaveFile: ({ token, copyToClipboard }) =>
    ipcRenderer.invoke('cyannota:finish-save-file', { token, copyToClipboard }),
  finishClipboardFile: ({ token }) =>
    ipcRenderer.invoke('cyannota:finish-clipboard-file', { token }),
  abortSaveFile: ({ token }) =>
    ipcRenderer.invoke('cyannota:abort-save-file', { token }),
  showErrorMessage: ({ title, message, detail }) =>
    ipcRenderer.invoke('cyannota:show-error-message', { title, message, detail }),
  onOpenFiles: (callback) => {
    if (typeof callback !== 'function') return () => undefined;
    openFileListeners.add(callback);
    while (pendingOpenFileBatches.length) callback(pendingOpenFileBatches.shift());
    return () => openFileListeners.delete(callback);
  },
});
