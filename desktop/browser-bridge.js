(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const updateListeners = new Set(), closeListeners = new Set(), openListeners = new Set();
  const browserSaves = new Map(), knownBlobs = new WeakMap();
  let initialFiles, ready = false, dirty = false, saving = null, closing = false, stateKey = '', revision = 0;
  let markReady; const recovered = new Promise(resolve => { markReady = resolve; });
  const language = () => localStorage.getItem('cyannota.locale') === 'fr' ? 'fr' : 'en';
  const t = (en, fr) => language() === 'fr' ? fr : en;
  async function request(name, input = {}) {
    const response = await fetch(new URL('api/' + name, base), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input), credentials: 'omit', cache: 'no-store' });
    const result = await response.json(); if (!response.ok) throw new Error(result.error || 'CyAnnota local host error.'); return result;
  }
  async function encode(value) {
    if (value instanceof Blob) {
      let stored = knownBlobs.get(value);
      if (!stored) {
        stored = (async () => {
          const hash = await crypto.subtle.digest('SHA-256', await value.arrayBuffer());
          const id = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
          const response = await fetch(new URL('api/blob/' + id, base), { method: 'PUT', body: value, credentials: 'omit' });
          if (!response.ok) throw new Error((await response.json()).error || 'Media checkpoint failed.');
          return { __cyannotaHostBlob: 1, id, type: value.type, ...(value instanceof File ? { name: value.name, lastModified: value.lastModified } : {}) };
        })();
        knownBlobs.set(value, stored);
        stored.catch(() => knownBlobs.delete(value));
      }
      return stored;
    }
    if (Array.isArray(value)) return Promise.all(value.map(encode));
    if (value && typeof value === 'object') return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) => [key, await encode(item)])));
    return value;
  }
  async function decode(value) {
    if (value?.__cyannotaHostBlob === 1 && /^[a-f0-9]{64}$/.test(value.id)) {
      const response = await fetch(new URL('api/blob/' + value.id, base), { credentials: 'omit' });
      if (!response.ok) throw new Error('A saved media file is missing. / Un média sauvegardé est manquant.');
      const blob = await response.blob();
      const file = typeof value.name === 'string' ? new File([blob], value.name, { type: value.type || '', lastModified: value.lastModified }) : new Blob([blob], { type: value.type || '' });
      knownBlobs.set(file, Promise.resolve(value)); return file;
    }
    if (Array.isArray(value)) return Promise.all(value.map(decode));
    if (value && typeof value === 'object') return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) => [key, await decode(item)])));
    return value;
  }
  async function checkpoint() {
    if (saving) return saving;
    const startedAt = revision;
    const operation = (async () => { for (const callback of closeListeners) await callback(); if (revision === startedAt) dirty = false; })();
    saving = operation; try { await operation; } finally { saving = null; }
  }
  async function heartbeat() {
    try {
      const result = await request('heartbeat');
      const key = JSON.stringify(result.state);
      if (key !== stateKey) { stateKey = key; updateListeners.forEach(callback => callback(result.state)); }
      if (result.close && !closing) {
        closing = true;
        try {
          await checkpoint();
          await request('close-result', { token: result.close, success: true });
          ready = false;
          const message = document.createElement('p'); message.style.cssText = 'font:18px system-ui;padding:32px;line-height:1.6';
          message.textContent = t('CyAnnota has saved your workspace and closed. You can close this tab.', 'CyAnnota a sauvegardé votre espace de travail et s’est fermé. Vous pouvez fermer cet onglet.');
          document.body.replaceChildren(message);
        } catch (error) {
          await request('close-result', { token: result.close, success: false, error: error.message });
          alert(error.message); closing = false;
        }
      }
    } catch { /* An explicit closed session may no longer answer; do not discard its saved workspace. */ }
  }
  const unsupportedClipboard = async () => { throw new Error(t('File clipboard is unavailable in browser mode. Save the ZIP instead.', 'Le presse-papiers de fichiers est indisponible en mode navigateur. Enregistrez le ZIP.')); };
  window.cyAnnotaDesktop = {
    browserHost: true,
    getUpdaterState: () => request('state'), checkForUpdates: () => request('check'),
    openUpdater: input => request('update', input),
    rendererReady: async () => {
      const result = await request('ready');
      if (result.recovery) {
        closing = true; initialFiles = Promise.resolve([]); markReady();
        const message = document.createElement('p'); message.style.cssText = 'font:18px system-ui;padding:32px';
        message.textContent = t('CyInstaller recovery is open. This local host is closing. You can close this tab.', 'La récupération CyInstaller est ouverte. Cet hôte local se ferme. Vous pouvez fermer cet onglet.');
        document.body.replaceChildren(message); return result;
      }
      ready = true; markReady(); return result;
    },
    requestClose: () => request('close-request'),
    onUpdaterState: callback => { updateListeners.add(callback); return () => updateListeners.delete(callback); },
    onPrepareClose: callback => { closeListeners.add(callback); return () => closeListeners.delete(callback); },
    readWorkspace: async () => decode(await request('workspace-read')),
    writeWorkspace: async value => { await request('workspace-write', await encode(value)); },
    chooseSaveFile: async ({ name }) => {
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const handle = await window.showSaveFilePicker({ suggestedName: name, id: 'cyannota-save' });
          const token = crypto.randomUUID(); browserSaves.set(token, { handle, bytes: 0 });
          return { canceled: false, token, fileName: handle.name };
        } catch (error) { if (error.name === 'AbortError') return { canceled: true }; /* Firefox and browser policy may require the host save path. */ }
      }
      const info = await request('save-info');
      const chosen = prompt(t('Save in: ', 'Enregistrer dans : ') + info.directory + '\n' + t('File name:', 'Nom du fichier :'), name);
      if (chosen === null) return { canceled: true };
      return request('save-choose', { name: chosen });
    },
    beginSaveFile: async ({ token }) => {
      const item = browserSaves.get(token); if (!item) return request('save-begin', { token });
      item.stream = await item.handle.createWritable(); return { started: true };
    },
    writeSaveChunk: async ({ token, base64 }) => {
      const item = browserSaves.get(token); if (!item) return request('save-chunk', { token, base64 });
      const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
      await item.stream.write(bytes); item.bytes += bytes.length; return { written: bytes.length };
    },
    finishSaveFile: async input => {
      const item = browserSaves.get(input.token); if (!item) return request('save-finish', input);
      await item.stream.close(); browserSaves.delete(input.token);
      return { saved: true, bytesWritten: item.bytes, copied: false, fileName: item.handle.name, renamed: false,
        ...(input.copyToClipboard ? { copyError: t('The file was saved. File clipboard is unavailable in browser mode.', 'Le fichier est enregistré. Le presse-papiers de fichiers est indisponible en mode navigateur.') } : {}) };
    },
    abortSaveFile: async input => {
      const item = browserSaves.get(input.token); if (!item) return request('save-abort', input);
      await item.stream?.abort(); browserSaves.delete(input.token); return { aborted: true };
    },
    prepareClipboardFile: unsupportedClipboard, finishClipboardFile: unsupportedClipboard,
    readClipboardFiles: async () => [],
    showErrorMessage: async ({ title, message, detail }) => { alert(title + '\n\n' + message + '\n\n' + detail); return { shown: true }; },
    onOpenFiles: callback => {
      openListeners.add(callback);
      if (!initialFiles) initialFiles = recovered.then(() => request('open-files')).then(async files => Promise.all(files.map(async file => {
        const response = await fetch(new URL('api/open/' + file.id, base));
        if (!response.ok) throw new Error('The requested media could not be opened.');
        return { name: file.name, type: '', bytes: await response.arrayBuffer() };
      })));
      initialFiles.then(files => { if (files.length && openListeners.has(callback)) { callback(files); initialFiles = Promise.resolve([]); dirty = true; } }).catch(error => alert(error.message));
      return () => openListeners.delete(callback);
    },
  };
  for (const event of ['input', 'change', 'pointerup', 'paste', 'drop']) document.addEventListener(event, () => { if (ready) { dirty = true; revision++; } }, { capture: true });
  window.addEventListener('beforeunload', event => { if (ready && dirty) { void checkpoint(); event.preventDefault(); event.returnValue = ''; } });
  setInterval(() => { if (ready && dirty && !closing) void checkpoint().catch(() => {}); }, 5000);
  setInterval(() => { void heartbeat(); }, 1000);
  void heartbeat();
})();
