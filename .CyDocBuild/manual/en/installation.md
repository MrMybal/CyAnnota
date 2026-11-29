---
id: installation
title: Run CyAnnota and open help
description: Understand browser, Windows and local Linux editions.
section: Manual
order: 80
parent: overview
revision: 5
previous: integration
next: troubleshooting
---

## Browser edition {#browser}

Open [CyAnnota in a recent desktop browser](https://mrmybal.github.io/CyAnnota/). Import media, annotate, then download a save or export. No Node.js installation is needed to use it. Media processing uses the local device; video conversion needs available memory and WebAssembly, and 3D needs WebGL 2. Clipboard support depends on browser permissions and the types provided by the source application.

The hosted app needs its resources to load. This is separate from the exported manual, which opens from a local folder without a server.

## Windows edition {#windows}

Use the [published Windows releases](https://github.com/MrMybal/CyAnnota/releases). Version 0.4.6 provides the CyInstaller setup and autonomous portable ZIP. Node.js is a build requirement, not a requirement for running a packaged app.

The 0.4.6 managed installer uses CyInstaller for update checks, installation and rollback. For migration from a legacy installed NSIS copy, first save your work and back up the application profile. The default user folder is %LOCALAPPDATA%/Programs/CyAnnota; machine scope uses %ProgramFiles%/CyAnnota. You can select another folder if you have permission to write there. If the intended folder contains a legacy installation, back up your projects and profile outside the program folder, close CyAnnota, use that installation’s registered uninstaller, and confirm the destination is available before running the new setup. Avoid running both copies against the same profile.

## Linux edition {#linux}

The local Linux x64 build installs for your user by default, without administrator rights. Its default destination is ~/.local/opt/CyAnnota. Run the setup as your normal user. A machine-wide destination is optional and requires permission to modify that destination. Existing /opt installations are not silently moved.

The launcher uses Electron with its namespace sandbox when your Linux configuration permits it. If Linux blocks that route or native desktop libraries are missing, CyAnnota opens its local editor in your installed default browser. The browser keeps its own sandbox. This fallback needs no special Chromium permissions, sudo command or security-policy change. Media and processing stay on the computer; the local host is reachable only through its loopback session address.

In browser mode, Close app saves a workspace checkpoint before stopping the local host. Keep the page open until it acknowledges completion. Save an editable .cyannota file for an independent backup. A browser can limit file clipboard export: save the ZIP and attach the file instead. Text and image clipboard access follows browser permissions. Where the browser has no save picker, a filename prompt shows the local save directory.

Linux portable packages follow the same launch rule. Extract the generated ZIP into a writable folder, run ./cyannota and keep the whole folder when moving it. The copy's configuration, projects and checkpoint/source cache stay in UserData. An older Electron profile is kept intact; reopen a saved .cyannota project to move older native work into browser mode.

Install the downloaded, verified .deb file with APT. It uses system installation permissions; each user retains their XDG profile. Updates go through CyInstaller and the verified GitHub .deb, without adding a publisher APT repository. Choose the per-user .run or portable ZIP to avoid system installation.

## Autonomous portable ZIP on Windows {#portable}

The current source build supports a new CyInstaller portable ZIP, separate from the older portable .exe download. Extract it into a writable folder and run CyAnnota.exe. Keep the whole folder when moving it. Its own engine updates only that copy; CyInstallerUpdate.exe can also open the updater directly.

Settings, work checkpoints, cache and logs stay inside UserData in that folder. Portable projects save to UserData/data by default. If you select an external folder, it stays external. Close the app before moving the folder; its internal remembered save location follows the move. Separate extracted copies have independent profiles.

For an older portable executable, first save an editable .cyannota project. Extract the new ZIP separately and open that project there. Your older profile is not imported or deleted automatically. If the managed portable archive is damaged, restore a trusted archive separately and explicitly transfer UserData. Keep an independent project backup.

The Linux portable ZIP is also supported through its rootless launcher, as described above.

## Existing installations and changing folders {#installation-folder}

Correcting the default folder does not move an existing installation. A managed copy already installed in an older suffixed folder can remain there and receive updates through its own engine. Do not rename its folder or edit its receipt or registry entries.

To move an installed copy, first save an editable .cyannota project, close the app and back up its configuration/data outside both program folders. Use that copy’s registered uninstaller without requesting deletion of configuration or data (for the local CyInstaller CLI, use uninstall without --clean). Then install the corrected package with the same user/machine scope in the desired empty folder. Reopen CyAnnota, check your settings and saved project, and keep the backup until recovery is confirmed. If uninstall reports an error or the destination still contains unidentified files, stop and resolve that situation; do not add a suffix to bypass it.

The setup keeps a writable custom-folder choice; selecting machine scope does not force Program Files. A native .deb has a package-managed system location and is not relocated manually; use the .run installer for a custom location. Moving a complete portable folder remains a separate supported workflow.

## Updates and ongoing work {#updates}

The version appears below the logo. The web edition can notify you of a newer GitHub release; managed desktop installations use CyInstaller. Opening an update window does not by itself close your work. Finish exports and active paint sessions first. Desktop closure checkpoints the workspace; a failed checkpoint keeps the editor open with an explanation.

An offline update check cannot prove there is no newer release. Retry when connected. Keep an external .cyannota save before changing versions.

GitHub mode uses the configured repository, HTTPS and SHA-256 checksums. It does not add a publisher cryptographic signature. A copy that already adopted Ed25519 or a root authority rejects a return to GitHub mode through an ordinary update; retain that policy or use a separate fresh installation, then reopen an independent project save.

## Offline help {#offline-help}

Choose **Help** or press **F1**. Desktop packages include a local manual; browser builds serve the same reader alongside the app. You can also open Documentation/Documentation.html from a full distribution folder. Keep its DocData directory beside it, and keep the complete folder when copying the manual to another computer. English and French, search, the illustration and diagrams are available offline.
