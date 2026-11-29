# Notices des composants tiers

CyAnnota inclut ou utilise les composants tiers ci-dessous. Ces composants ne sont pas couverts par le copyright de CyAnnota et restent soumis à leurs licences respectives.

## Traitement vidéo

### @ffmpeg/core 0.12.10

- Licence déclarée par le paquet distribué : `GPL-2.0-or-later`.
- Projet et code source correspondant : <https://github.com/ffmpegwasm/ffmpeg.wasm>
- Texte de la GPL v2 : [`licenses/GPL-2.0.txt`](licenses/GPL-2.0.txt)

Le cœur WebAssembly contient du code dérivé de FFmpeg. FFmpeg est généralement sous LGPL-2.1-or-later, mais certains composants et configurations relèvent de la GPL. La distribution CyAnnota respecte donc la licence GPL déclarée par la version exacte de `@ffmpeg/core` installée.

### @ffmpeg/ffmpeg 0.12.15

- Licence : MIT.
- Projet : <https://github.com/ffmpegwasm/ffmpeg.wasm>

## Installation et mises à jour Windows

- CyInstaller 0.1.0 — MIT — <https://github.com/MrMybal/CyInstaller>
- Texte de licence et attribution : [`licenses/CyInstaller-MIT.txt`](licenses/CyInstaller-MIT.txt).
- Moteur distribué dans les installations gérées ; absent de l’édition navigateur.

## Hôte local Linux / Linux local host

- Node.js 24.22.3 LTS — MIT and bundled component terms — <https://nodejs.org/>.
- The Linux payload includes its complete `LICENSE` as `resources/legal/Node-LICENSE.txt`. / Le paquet Linux inclut le texte complet sous ce chemin.
- Official runtime archive SHA-256: `061ec3e3062115705b56b51fa9cc330ab50d34b6969387d4e4b1a50c6809acc2`.
- Used for the rootless local browser host; not required by the hosted browser edition. / Utilisé pour l’hôte navigateur local sans privilèges ; inutile pour l’édition Web hébergée.

## Interface et archives

- React 19.3.0 et React DOM 19.3.0 — MIT — <https://react.dev/>
- Next.js 16.3.5 — MIT — <https://nextjs.org/>
- JSZip 3.10.2 — utilisé selon l’option MIT de sa double licence MIT ou GPL-3.0-or-later — <https://stuk.github.io/jszip/>
- Electron 44.3.0 — MIT — <https://www.electronjs.org/>
- Three.js 0.186.0 et ses types TypeScript — MIT — <https://threejs.org/>

Le runtime Electron incorpore Chromium et d’autres composants. Les distributions Electron générées conservent les fichiers de licences et notices Chromium livrés avec Electron.

Le texte standard de la licence MIT est disponible dans [`licenses/MIT.txt`](licenses/MIT.txt). Les mentions de copyright propres à chaque composant sont disponibles dans leurs distributions et dépôts sources respectifs.

## Lecteur de documentation / Documentation reader

- CyDoc 0.2.0, commit `9837f81` — MIT — <https://github.com/MrMybal/CyDoc>.
- Texte complet : [CyDoc MIT](Documentation/DocData/notices/CyDoc-MIT.txt).
- Les notices Marked et Prism de génération accompagnent le lecteur sous [DocData/notices](Documentation/DocData/notices/). / Build-time Marked and Prism notices accompany the reader in that directory.
- Le manuel reste distinct des consignes IA `Documentation/DocAI.md`. / The human manual is separate from the AI sidecar.
