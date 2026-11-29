# CyAnnota 0.4.6 — Beta

[English](VERSION.md) · [Français](VERSION.fr.md) · [README](README.md) · [Release 0.4.6](https://github.com/MrMybal/CyAnnota/releases/tag/v0.4.6)

CyAnnota remains in **beta**. This version brings Windows/Linux installation, autonomous portable ZIPs, workspace recovery and the bilingual offline manual together.

## Published Windows build

- Windows x64: a true CyInstaller .exe installer and a portable ZIP.
- Linux x64: a per-user .run installer, .deb package and portable ZIP.
- Updates, startup confirmation and rollback use each copy’s local engine.
- GitHub mode uses the configured repository, HTTPS and SHA-256; no publisher cryptographic signature is claimed.
- Linux keeps sandboxing and opens the editor in the installed browser when Electron is blocked.
- Help/F1 in image, video and 3D editors; complete English and French editions.

The corrected setup proposes CyAnnota as the folder name and retains custom destination selection. Existing installations stay in their registered folder. Before replacing a legacy NSIS installation in an occupied target, back up the project/profile, use its registered uninstaller and confirm that target is available. Follow the [controlled reinstall procedure](Documentation/Documentation.html#/en/installation/installation-folder) when changing folders. The portable is a ZIP to extract, with its data in UserData.

## Online edition and current source

The [online edition](https://mrmybal.github.io/CyAnnota/) and its [matching source](https://mrmybal.github.io/CyAnnota/source.zip) remain available. Check the version displayed in the app: the site can be deployed separately from desktop packages.

## Known limitations

- Browser clipboard operations depend on the browser's supported formats and permissions. Downloading the project or ZIP is the fallback when archive copying is unavailable.
- Video decoding depends on the file's codecs and browser support. Local conversion can take time and use substantial memory; no fixed performance or file-size guarantee is provided.
- `.blend` files are not converted inside CyAnnota. Export them as GLB from Blender first.
- Model compatibility depends on the selected format and its resources. Include companion files for glTF or models with external textures; a self-contained GLB is easier to transfer. OBJ import does not load a separate MTL material definition.
- Mesh paint is approximate guidance. Delete, recolor and separate actions annotate a request; they do not change the model geometry or materials.
- Human exports contain annotation text and project data without prompt files. Use Save to retain source media; delivery exports may optimize images or omit original videos.

## Reported issues

The release notes do not publish a bug-by-bug list. Consult the [issue tracker](https://github.com/MrMybal/CyAnnota/issues) for reports and [release history](https://github.com/MrMybal/CyAnnota/releases) for published changes.

When reporting a problem, include the CyAnnota version, Web or Windows edition, browser if relevant, media format, steps to reproduce and the displayed error. Share a small public test file when possible.
