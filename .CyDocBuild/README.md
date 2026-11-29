# Documentation tooling / Outillage documentaire

This folder is for maintainers, outside the human manual. The application manual opens at `../Documentation/Documentation.html#/en/overview` or `#/fr/overview`, without a server. Ship the complete `Documentation/` tree; do not ship this tooling directory.

Ce dossier est destiné à la maintenance, hors du manuel utilisateur. Le manuel s’ouvre à `../Documentation/Documentation.html#/fr/overview` ou `#/en/overview`, sans serveur. Distribuez tout `Documentation/`, sans ce dossier d’outillage.

## Build / Générer

From the application root, with Node.js 22+ / Depuis la racine de l’application, avec Node.js 22+ :

```sh
npm ci --prefix .CyDocBuild
npm run docs:build
npm run docs:check
```

Both commands compile and validate; `check` also writes the export. They build in a fresh bounded staging folder and replace the generated tree only after successful validation. The configuration version follows the root package. Normal web and desktop renderer builds regenerate and include the complete manual; the root docs commands install the locked documentation dependencies if they are missing. That first installation can require access to the npm registry; reading the exported manual does not. No workflow is needed to generate the offline manual.

Les deux commandes compilent et valident ; `check` écrit aussi l’export. Elles génèrent dans un dossier temporaire délimité et ne remplacent la sortie qu’après validation. La version de configuration suit celle du paquet racine. Les compilations Web et du rendu de bureau régénèrent et incluent le manuel entier ; les commandes docs de la racine installent les dépendances verrouillées si elles manquent. Cette première installation peut nécessiter l’accès au registre npm ; la lecture du manuel exporté ne le nécessite pas. Aucun workflow n’est nécessaire pour générer le manuel hors ligne.

## Inputs and routes / Sources et adresses

- Edit `manual/en/` and `manual/fr/`; preserve page IDs, explicit anchors, parent IDs and reading destinations in both languages. Update English `revision` and French `sourceRevision` together after translating a meaning change.
- Modifiez `manual/en/` et `manual/fr/` ; gardez les identifiants de page, ancres explicites, parents et destinations de parcours dans les deux langues. Après traduction d’un changement de sens, actualisez ensemble `revision` anglais et `sourceRevision` français.
- Keep application-owned public assets in `assets/`. Only the image reader is enabled; static diagrams need no extra module. Preserve the app logo and the original screenshot.
- Gardez les médias publics de l’application dans `assets/`. Seul le module image est activé ; les schémas statiques ne nécessitent aucun module supplémentaire. Conservez le logo et la capture d’origine.
- AI/build guidance stays here or in the generated `Documentation/DocAI.md`, never in the human navigation/search. Existing root README, version and `docs/` guide links remain valid.
- Les instructions IA et de génération restent ici ou dans `Documentation/DocAI.md`, jamais dans la navigation/recherche humaine. Les liens existants des README, notes de version et guides `docs/` restent valides.

## Pinned reader / Lecteur épinglé

CyDoc 0.2.0 comes from [commit 9837f81](https://github.com/MrMybal/CyDoc/commit/9837f81). `vendor/cydoc-0.2.0.tgz` was packed from that exact commit after compiling its TypeScript; it does not include changes from the local CyDoc working tree. Archive SHA-256: `51ed2a5df1290a50ac8ec21db454637ebdea8c2225cb90376d19431580431628`. The separate lockfile pins its build dependencies. The app remains AGPL-3.0-only; CyDoc and its dependency notices are copied into `Documentation/DocData/notices/`.

CyDoc 0.2.0 provient du [commit 9837f81](https://github.com/MrMybal/CyDoc/commit/9837f81). `vendor/cydoc-0.2.0.tgz` est empaqueté depuis ce commit exact après compilation TypeScript ; les changements de la copie de travail CyDoc locale ne sont pas inclus. SHA-256 de l’archive : `51ed2a5df1290a50ac8ec21db454637ebdea8c2225cb90376d19431580431628`. Le fichier de verrouillage séparé fixe les dépendances de génération. L’application reste AGPL-3.0-only ; les notices CyDoc et dépendances sont copiées sous `Documentation/DocData/notices/`.

## Check / Vérifier

Open `Documentation.html` via `file://` with external network disabled. Exercise English/French navigation, an explicit anchor, search, image enlargement, diagram enlargement and Escape at desktop and narrow widths. Check Help/F1 from image, video and model editors. Build success alone does not establish native Windows/Linux rendering or packaging. Keep test results and maintenance history outside the human manual.

Ouvrez `Documentation.html` via `file://`, réseau externe bloqué. Vérifiez anglais/français, ancre explicite, recherche, agrandissement d’image et de schéma, Échap, largeur de bureau et étroite. Vérifiez Aide/F1 depuis les éditeurs image, vidéo et modèle. Une génération réussie ne prouve pas le rendu natif Windows/Linux ni l’empaquetage. Gardez les résultats d’essais et historiques de maintenance hors du manuel humain.
