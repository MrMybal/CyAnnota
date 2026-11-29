const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const { APP_ID, readPortableLayout } = require('./portable-layout.cjs');

function parseResult(stdout, exitCode) {
  const events = stdout.split(/\r?\n/).filter(Boolean).flatMap((line) => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
  const result = events.filter((event) => event.type === 'result').at(-1);
  if (!result || result.v !== 1 || result.code !== exitCode) {
    throw new Error(`CyInstaller returned no valid final result (exit ${exitCode}).`);
  }
  return result;
}

function hasExpectedProfilePaths(info, manifest, platform = process.platform) {
  if (info.package?.type === 'deb') {
    const deb = manifest.linux_packages?.deb;
    // Debian receipts identify the system package; application data uses each user's XDG profile.
    return platform === 'linux' && info.scope === 'machine' && deb?.enabled === true &&
      info.package.name === (deb.package || APP_ID);
  }
  return path.isAbsolute(info.paths?.config || '') && path.isAbsolute(info.paths?.data || '');
}

class CyInstaller {
  constructor({ installationRoot, packaged, portableLayout, spawnProcess = spawn, timeoutMs = 90000 }) {
    this.root = path.resolve(installationRoot);
    this.packaged = packaged;
    this.spawnProcess = spawnProcess;
    this.timeoutMs = timeoutMs;
    this.engineDirectory = path.join(this.root, '_cyinstall');
    this.cli = path.join(this.engineDirectory, process.platform === 'win32' ? 'cyinstall.exe' : 'cyinstall');
    this.ui = path.join(this.engineDirectory, process.platform === 'win32' ? 'cyinstall-ui.exe' : 'cyinstall-ui');
    this.queue = Promise.resolve();
    this.operations = new Map();
    this.uiProcess = null;
    this.listener = () => {};
    this.installation = null;
    this.state = { mode: packaged ? 'unmanaged' : 'development', status: 'idle', busy: false };
    if (!packaged) return;
    try {
      const portable = portableLayout || readPortableLayout(this.root);
      if (portable) this.root = portable.root;
      const info = portable?.installation || JSON.parse(fs.readFileSync(path.join(this.engineDirectory, 'app-install.json'), 'utf8'));
      const manifest = JSON.parse(fs.readFileSync(path.join(this.engineDirectory, 'cyinstaller.json'), 'utf8'));
      if (info.schema_version !== 1 || info.app_id !== APP_ID || manifest.app?.id !== APP_ID ||
          !path.isAbsolute(info.install_dir || '') || path.resolve(info.install_dir) !== this.root || !['user', 'machine'].includes(info.scope) ||
          !hasExpectedProfilePaths(info, manifest)) {
        throw new Error('The CyInstaller registration does not match this installation.');
      }
      if (!fs.statSync(this.cli).isFile() || !fs.statSync(this.ui).isFile()) {
        throw new Error('The installed CyInstaller engine is incomplete.');
      }
      this.installation = info;
      this.state = { mode: 'managed', status: 'idle', busy: false, currentVersion: info.version, portable: info.portable === true };
    } catch (error) {
      const expected = fs.existsSync(this.engineDirectory);
      this.state = { mode: expected ? 'repair-required' : 'unmanaged', status: expected ? 'error' : 'idle', busy: false,
        error: expected ? error.message : 'Install a CyInstaller edition in a new directory to enable managed updates.' };
    }
  }

  targetArguments() {
    // A portable engine resolves its own local marker; never look up a global installation.
    return this.installation?.portable ? [] : ['--app', APP_ID, '--scope', this.installation.scope];
  }

  getState() { return { ...this.state }; }
  onChange(listener) { this.listener = listener; }
  setState(patch) { this.state = { ...this.state, ...patch }; this.listener(this.getState()); return this.getState(); }

  execute(argumentsList) {
    return new Promise((resolve, reject) => {
      const child = this.spawnProcess(this.cli, ['--json', ...argumentsList, ...this.targetArguments()], {
        cwd: this.engineDirectory, shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '', stderr = '', settled = false;
      const finish = (error, result) => {
        if (settled) return;
        settled = true; clearTimeout(timer);
        if (error) reject(error); else resolve(result);
      };
      const timer = setTimeout(() => {
        child.kill(); finish(new Error('CyInstaller did not respond before the timeout.'));
      }, this.timeoutMs);
      child.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
        if (Buffer.byteLength(stdout) > 2 * 1024 * 1024) { child.kill(); finish(new Error('CyInstaller output exceeded its limit.')); }
      });
      child.stderr.on('data', (chunk) => { stderr = (stderr + chunk.toString()).slice(-8000); });
      child.once('error', (error) => finish(error));
      child.once('close', (code) => {
        try {
          const result = parseResult(stdout, code);
          if (![0, 100, 102, 103].includes(code)) {
            throw new Error(`CyInstaller (${code}): ${result.message || result.status || stderr || 'Unknown error'}`);
          }
          finish(null, result);
        } catch (error) { finish(new Error(error.message + (stderr ? '\n' + stderr : ''))); }
      });
    });
  }

  run(key, args) {
    if (!this.installation) return Promise.reject(new Error(this.state.error || 'This application is not managed by CyInstaller.'));
    if (this.uiProcess) return Promise.reject(new Error('The CyInstaller window is already open.'));
    if (this.operations.has(key)) return this.operations.get(key);
    const operation = this.queue.catch(() => {}).then(async () => {
      this.setState({ busy: true, error: undefined });
      try { return await this.execute(args); }
      catch (error) { this.setState({ status: 'error', error: error.message }); throw error; }
      finally { this.setState({ busy: false }); }
    });
    this.queue = operation;
    this.operations.set(key, operation);
    operation.then(() => this.operations.delete(key), () => this.operations.delete(key));
    return operation;
  }

  async startup() {
    if (!this.installation) return this.getState();
    const result = await this.run('startup', ['startup']);
    if (result.code === 103) this.setState({ status: 'rollback-suggested', result });
    return result;
  }

  async confirm() {
    if (!this.installation) return this.getState();
    const result = await this.run('confirm', ['confirm']);
    if (result.code !== 0) throw new Error('CyInstaller did not confirm application startup.');
    return result;
  }

  async check({ auto = false } = {}) {
    if (!this.installation) return this.getState();
    const result = await this.run(auto ? 'check-auto' : 'check-manual', ['check', ...(auto ? ['--auto'] : [])]);
    this.setState({ status: result.status, result, latestVersion: result.latest_version,
      currentVersion: result.current_version || this.state.currentVersion, error: undefined });
    return this.getState();
  }

  async openWindow({ rollback = false, pid = process.pid, locale = 'en' } = {}) {
    if (!this.installation) throw new Error(this.state.error || 'This application requires a CyInstaller installation.');
    if (this.uiProcess || this.operations.size) throw new Error('A CyInstaller operation is already in progress.');
    const args = [...(rollback ? ['startup'] : ['update', 'ui']), ...this.targetArguments(),
      '--wait-pid', String(pid), '--relaunch', '--lang', locale === 'fr' ? 'fr' : 'en'];
    await new Promise((resolve, reject) => {
      const child = this.spawnProcess(this.ui, args, { cwd: this.engineDirectory, shell: false, detached: true,
        windowsHide: false, stdio: 'ignore' });
      this.uiProcess = child;
      child.once('error', (error) => {
        this.uiProcess = null; this.setState({ status: 'error', error: error.message }); reject(error);
      });
      child.once('spawn', () => { child.unref(); resolve(); });
      child.once('exit', (code) => {
        this.uiProcess = null;
        if (code && code !== 6) this.setState({ status: 'error', error: `CyInstaller window exited with code ${code}.` });
      });
    });
    return { opened: true };
  }
}

module.exports = { APP_ID, CyInstaller, parseResult, hasExpectedProfilePaths };
