# CyInstaller integration

[English manual](../Documentation/Documentation.html#/en/installation) · [Manuel français](../Documentation/Documentation.html#/fr/installation)

## Identity and data

CyAnnota 0.4.6 uses CyInstaller 0.1.0 with app.id `com.cyberalien.cyannota`. Both platforms use the same `.cyinstaller/cyinstaller.json`; the Linux-named copy is retained for existing tooling links and must remain identical. Configuration/data stay under the existing cyannota-desktop profile. Windows cache/log defaults retain their existing paths. Linux browser checkpoints retain `XDG_CACHE_HOME/cyannota-desktop`; system/deb registrations never redirect a user's profile into system data directories.

## Installation name and folders

Keep app.name equal to CyAnnota. New user installs use {programs}/CyAnnota, and machine installs use {programfiles}/CyAnnota. The existing parent locations are retained; allow_custom_dir stays true, so either scope accepts a suitable destination chosen by the user. Shortcuts and Windows uninstall DisplayName use CyAnnota; internal IDs and engine executable names stay unchanged.

Corrected defaults do not relocate installed copies. Their local engine continues to use the registered installation root. For an optional move, back up user projects and the profile outside the program folders, close the app, run its registered uninstaller while keeping configuration/data, then install into the requested empty folder with the same scope. Validate restoration before discarding the backup. Prepare an occupied legacy target before starting setup; do not invent another suffix, rename installed directories, or rewrite receipts/registry state. See the [human procedure](../Documentation/Documentation.html#/en/installation/installation-folder).

## Repackage an existing release

For a packaging-only correction, keep the application version and reuse the checksum-verified installed payload from the published release. Do not invoke renderer or electron-builder compilation. The preparation command verifies the payload and matching engine, extracts into a fresh directory, and changes only the offline manual and legal manifest resources. It checks that all other files, including app.asar and executables, remain byte-identical.

```sh
python scripts/prepare-cyinstaller-repackage.py --source-release <verified-release-folder> --out <new-staging-folder> --cli <verified-native-cli>
node scripts/cyinstaller-release.mjs --cli <verified-native-cli> --app-dir <new-staging-folder>/app --out <new-release-folder>
```

Use Windows on Windows and an existing WSL for Linux. Regenerate the complete portable ZIPs too when their manifest/manual resources change, then combine platform metadata and regenerate the source archive and SHA256SUMS.txt. Keep the same GitHub trust policy and user-data paths. Replace the affected release files only after isolated default/custom installation, startup, update and uninstall checks.

## Portable copies

Windows and Linux portable ZIPs contain their own generated `_cyinstall` engine and `CyInstallerUpdate` launcher. Config/data/cache/logs live in `UserData`. The application validates the relative receipt and all path boundaries before creating sessions. Update and rollback preserve these folders; separate extracted copies are independent.

## Runtime integration

`desktop/cyinstaller.cjs` serializes calls to each copy's local engine. It handles check/check --auto, startup/confirm and the update UI with the application PID. A normal close checkpoints all tabs and original media. Active exports, paint sessions and integration sessions can refuse closure. The Linux launcher retains sandboxing and selects the installed browser when namespace or desktop-library requirements are unavailable. See [Linux](LINUX.md).

## Build and release

Use the verified official Windows/Linux x64 engines from CyInstaller 0.1.0. Compare the downloaded archive SHA-256 against GitHub asset metadata and SHA256SUMS.txt before extracting/executing it. Build Windows on Windows and Linux packages in an existing WSL/Linux environment.

```sh
npm run cyinstaller:pack
node scripts/cyinstaller-release.mjs --cli <verified-windows-cli> --out <new-windows-release>
npm run cyinstaller:pack:linux
node scripts/cyinstaller-release.mjs --cli <verified-linux-cli> --out <new-linux-release>
node scripts/combine-cyinstaller-release.mjs <verified-native-cli> <windows-release> <linux-release> <new-combined-release>
```

The explicit policy is `signing: {"mode":"github"}`. Do not provide --key or generate signing keys. The configured repository, HTTPS and SHA-256 are the verification basis; this does not assert a publisher cryptographic signature. The combine script requires byte-identical app manifests and uses CyInstaller release-manifest to generate one update.json containing both platforms, including the Linux .deb. It regenerates SHA256SUMS.txt for the complete output. Publish setups, full portable ZIPs, portable payloads, installed payloads, engines, cyinstaller.json and update.json together. No Actions workflow is needed for building or publishing.

## Migration

Public releases through 0.4.4 used NSIS and a legacy portable executable. Save work and the profile independently, close the old copy, and prepare an occupied canonical target with its verified registered uninstaller before running setup. Existing managed installations keep their registered path; use the controlled uninstall/reinstall procedure above for relocation. For an older portable, extract the new ZIP and open the independent save. A copy that already adopted Ed25519/root verification cannot switch to GitHub mode through an ordinary update. Do not weaken that stored policy; use a separate fresh copy with explicit data transfer instead.

## Verification

Run test:updater, test:linux-host, test:docs-links, TypeScript and docs:check. Use fresh isolated acceptance directories for real offline setup installation, two portable copies, folder moves, update/rollback, altered-asset refusal and startup confirmation. Tests must use the chosen GitHub policy without signing keys. Keep reports outside sources, manual and release assets. The .deb uses verified local APT installation without an added publisher repository; the per-user .run and portable remain rootless.
