# CyAnnota 0.4.6 — Bêta

[English](VERSION.md) · [Français](VERSION.fr.md) · [README](README.fr.md) · [Release 0.4.6](https://github.com/MrMybal/CyAnnota/releases/tag/v0.4.6)

CyAnnota reste en **bêta**. Cette version rassemble les installations Windows/Linux, les ZIP portables autonomes, la reprise des espaces de travail et le manuel bilingue hors ligne.

<a id="version-windows-publiée"></a>

## Version publiée

- Windows x64 : véritable installateur CyInstaller .exe et ZIP portable.
- Linux x64 : installateur .run par utilisateur, paquet .deb et ZIP portable.
- Mise à jour, confirmation de démarrage et retour arrière par le moteur local de chaque copie.
- Mode GitHub : dépôt configuré, HTTPS et SHA-256 ; aucune signature cryptographique éditeur n’est annoncée.
- Linux conserve son sandbox et ouvre l’éditeur dans le navigateur installé si Electron est bloqué.
- Aide/F1 dans les éditeurs image, vidéo et 3D ; anglais et français complets.

Le setup corrigé propose CyAnnota comme nom de dossier et garde le choix d’une destination personnalisée. Les installations existantes restent dans leur dossier enregistré. Avant de remplacer une ancienne installation NSIS dans une cible occupée, sauvegardez projet et profil, utilisez son désinstalleur enregistré et vérifiez que la cible est disponible. Suivez la [procédure de réinstallation contrôlée](Documentation/Documentation.html#/fr/installation/installation-folder) pour changer de dossier. Le portable est un ZIP à extraire, avec ses données dans UserData.

## Édition en ligne et sources actuelles

L’[édition en ligne](https://mrmybal.github.io/CyAnnota/) et le [code correspondant](https://mrmybal.github.io/CyAnnota/source.zip) restent disponibles. Consultez la version affichée dans l’application : le site peut être déployé séparément des paquets de bureau.

## Limites connues

- Les opérations du presse-papiers Web dépendent des formats et permissions du navigateur. Le téléchargement du projet ou du ZIP reste la solution de repli si la copie d’archive est indisponible.
- Le décodage vidéo dépend des codecs du fichier et du navigateur. La conversion locale peut prendre du temps et consommer beaucoup de mémoire ; aucune performance ni taille de fichier maximale fixe n’est garantie.
- Les fichiers `.blend` ne sont pas convertis dans CyAnnota. Exportez-les d’abord en GLB depuis Blender.
- La compatibilité des modèles dépend du format choisi et de ses ressources. Incluez les fichiers complémentaires des glTF ou des modèles à textures externes ; un GLB autonome est plus simple à transférer. L’import OBJ ne charge pas de définition de matériaux MTL séparée.
- La peinture sur le mesh donne une indication approximative. Les actions de suppression, changement de couleur et séparation annotent une demande ; elles ne modifient ni la géométrie ni les matériaux du modèle.
- Les exports Humain contiennent les textes d’annotation et les données du projet sans fichiers de prompt. Utilisez Sauver pour conserver les médias sources ; les exports destinataires peuvent optimiser les images ou omettre les vidéos originales.

## Problèmes signalés

Les notes de release ne publient pas de liste détaillée bug par bug. Consultez le [suivi des problèmes](https://github.com/MrMybal/CyAnnota/issues) pour les signalements et l’[historique des releases](https://github.com/MrMybal/CyAnnota/releases) pour les changements publiés.

Pour signaler un problème, indiquez la version de CyAnnota, l’édition Web ou Windows, le navigateur si pertinent, le format du média, les étapes de reproduction et l’erreur affichée. Joignez si possible un petit fichier de démonstration public.
