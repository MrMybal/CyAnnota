# Linux desktop build

User help: [English manual](../Documentation/Documentation.html#/en/installation) · [Manuel français](../Documentation/Documentation.html#/fr/installation).

Version 0.4.6 includes a Linux x64 launcher, per-user CyInstaller installation and autonomous portable distribution. The release includes .run, .deb and portable ZIP distributions.

## Install

Run the offline `.run` setup as your normal desktop user. **User** is the default scope, under `~/.local/opt/CyAnnota`; its installation and updates do not need administrator privileges. User launchers, associations and profiles stay in that user's directories. A deliberately selected machine-wide installation still needs permission to write its system destination. You can choose another writable folder. Existing installations are not moved by this default change; keep using their local updater, or follow the [controlled uninstall/reinstall procedure](../Documentation/Documentation.html#/en/installation/installation-folder) with an external data backup and the same scope. Do not rename installed folders or invent receipts.

The package never configures a root-owned/setuid Chromium helper, changes a sysctl, installs an AppArmor policy or installs system packages. It includes Node.js 24.22.3 LTS for the local browser host. A desktop browser already installed by the user or distribution is required for browser mode.

The `cyannota` launcher checks unprivileged namespaces and Electron's desktop libraries. When available, it opens Electron with the namespace/seccomp sandbox and the setuid mechanism disabled. When the kernel/policy blocks that route, or native desktop libraries are missing, it starts a loopback-only local host and opens the installed default browser. That browser retains its own sandbox. `--cyannota-browser` explicitly selects this mode. `--cyannota-no-open` starts the local host without opening a browser for automated checks.

Both routes process media on this computer. Browser mode does not upload media to an external service. It persists the complete workspace and original media locally, and the **Close app** button checkpoints the editor before stopping its host. The local host uses a fresh unpredictable session address. Keep the app running until the save/close acknowledgement appears. Closing a tab forcibly before an autosave finishes can lose its most recent edits.

In browser mode, Chromium browsers can offer their normal save picker. Otherwise CyAnnota asks for a filename and writes into the displayed save folder, numbering existing names. Direct file-to-clipboard export is unavailable in this mode; save the archive and attach it normally. Text/image clipboard support follows the browser's permissions.

## Portable distribution

Extract the CyInstaller-generated Linux portable ZIP into a writable folder and run `./cyannota`. It contains its own updater and engine; no setup or administrator action is required. Move the entire folder after closing it.

Configuration is under `UserData/config`, original projects/exports default to `UserData/data`, and workspace/browser cache is under `UserData/cache`. Logs use `UserData/logs`. Browser-mode checkpoints and source blobs are stored in the copy's `UserData/cache/browser-workspace`, independently of the browser profile. The original Electron IndexedDB profile is preserved; browser mode does not automatically import an older native draft. Reopen an editable `.cyannota` save to migrate that work.

Each copy uses its own local CyInstaller engine and preserved data paths. The browser host participates in startup confirmation and normal update closure. It refuses to close when the editor cannot checkpoint an export, paint session or integration. A browser tab that has been disconnected is not a substitute for an explicit project backup.

## Build

Use Node.js 22.13+ for tooling. The Linux payload can be packaged locally with electron-builder; the Linux release requires a trusted native CyInstaller build with portable support:

```sh
npm ci
npm ci --prefix .CyDocBuild
npm run cyinstaller:pack:linux
node scripts/cyinstaller-release.mjs --cli <absolute-cyinstall-path>
```

The build downloads a pinned official Node.js archive, checks its hardcoded SHA-256 and copies only the runtime and its complete license. `.runtime-cache/` is build input and is not shipped. The renderer is unpacked under `resources/app.asar.unpacked` so both Electron and the plain local Node host can read the same compiled assets. No workflow is needed.

## Reproduce validation

`npm run test:updater` verifies installed/portable registration, path boundaries and lifecycle argument forwarding. `npm run test:linux-host` checks local-session access, original-media/checkpoint storage, streamed saves, numbering, namespace probing and close acknowledgement. These tests do not establish native graphics-driver compatibility.

For a rootless launch check in a disposable Linux environment, run `./cyannota --cyannota-no-open` as a non-root user, with isolated XDG directories. Confirm the reported PID has the ordinary UID, `chrome-sandbox` has no setuid bit, and the local reader opens through the printed loopback session address. Test a blocked namespace policy without weakening it; the launcher must select browser mode. Open, save, close and reopen a multi-tab workspace, including original video/model files.

`scripts/test-cyinstaller-release.py` tests real installers and two independent portable copies using the explicit GitHub policy, without signing keys. It checks local engine targeting, data preservation, altered payload refusal, relocation, update and rollback in fresh isolated test directories.

## Before publication

Use the common manifest and combine-cyinstaller-release.mjs to publish one coherent Windows/Linux update.json and SHA256SUMS.txt. GitHub mode uses HTTPS/checksums without a publisher signature. The Debian package is installed from a verified local file by APT; no publisher APT repository is configured.
