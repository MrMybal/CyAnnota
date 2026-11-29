---
id: videos
title: Vidéo, GIF et arrêts sur image
description: Choisir entre retours temporels et captures, puis rogner et exporter.
section: Manuel
order: 50
parent: workspace
sourceRevision: 1
previous: images
next: models
---

## Choisir le mode d’édition {#modes}

Importez une vidéo ou un GIF avec le sélecteur de fichiers, un glisser-déposer ou les données compatibles du presse-papiers. Un onglet média s’ouvre à côté des images et modèles. La lecture dépend des codecs du navigateur. Si un MP4 est illisible, utilisez la conversion locale d’aperçu proposée par l’application ; renommer son extension ne le convertit pas.

| Mode | Ce que vous annotez | Sortie prévue |
| --- | --- | --- |
| Timeline complète | Une correction visible pendant un intervalle | Retours vidéo avec consignes temporelles |
| Capture → onglet | L’image affichée copiée dans un nouvel onglet image | Une image indépendante avec les outils image |
| Step frame → export | Des arrêts choisis dans cet onglet vidéo | Des images fixes de ces arrêts, avec leurs annotations propres |

Ces modes ont des portées d’annotation distinctes. Un arrêt correspond à une image choisie, pas à l’extraction de toutes les images de la vidéo. La molette et le clic droit glissé règlent la vue ; **Ajuster** rétablit l’affichage entier de la vidéo.

## Régler les annotations temporelles {#timeline}

Mettez en pause au moment voulu, choisissez un outil de dessin et marquez la vidéo. Sélectionnez la correction pour définir son message et ses temps de début/fin. Glissez le **corps** de sa barre dans la timeline pour déplacer tout l’intervalle sans changer sa durée. Glissez le **bord droit** pour modifier sa fin. Utilisez les champs numériques pour une valeur précise.

Le zoom de timeline change l’échelle temporelle ; le zoom du canvas change la taille affichée de la vidéo. Vérifiez les deux extrémités après un déplacement, surtout près des limites de la séquence conservée.

## Tutoriel : commenter deux instants précis {#frame-stops}

```steps
{"items":[{"title":"Choisir la première image","body":"Passez en Step frame → export et mettez en pause. Approchez du moment voulu, puis utilisez les commandes image précédente/suivante sur la vidéo en pause pour choisir l’image affichée.","result":"Vous voyez l’image à commenter, plutôt qu’une miniature sélectionnée à votre place."},{"title":"Créer un arrêt","body":"Utilisez l’action de création d’un stop, sélectionnez-le et dessinez une correction. Rédigez la demande pour cette image.","result":"L’arrêt est marqué sur la timeline et possède ses propres annotations."},{"title":"Ajouter un second instant","body":"Recherchez un autre moment, avancez image par image et créez un autre arrêt. Sélectionnez chacun pour vérifier son image et son message.","result":"Deux moments choisis peuvent être exportés comme images ; aucune extraction de toutes les images n’est nécessaire."}]}
```

L’avance image par image suit les images décodées lorsque cela est pris en charge ; elle ne repose pas sur une hypothèse fixe de 30 FPS. La recherche du navigateur, les durées variables et les codecs peuvent limiter les images disponibles. Examinez l’image réellement affichée avant de créer chaque arrêt.

## Rogner et réduire la taille {#trim}

Définissez **Début** et **Fin** dans le panneau de découpe vidéo avec la position actuelle ou ses commandes. Vérifiez la durée conservée et les annotations proches des limites. **Tout garder** rétablit l’intervalle entier. Sauver ou exporter une vidéo rognée encode localement la partie conservée et peut prendre du temps.

Utilisez **Compresser** pour choisir les réglages de sortie et contrôler le résultat. Gardez une sauvegarde modifiable avant un export allégé. La sauvegarde conserve les sources ; l’export destinataire peut omettre les vidéos originales sauf demande explicite. Consultez les [choix de paquet](doc:sharing#size).
