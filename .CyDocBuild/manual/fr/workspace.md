---
id: workspace
title: Espace de travail, onglets et messages
description: Associer chaque demande au bon média et à la bonne portée.
section: Manuel
order: 30
parent: overview
sourceRevision: 1
previous: quickstart
next: images
---

## Les onglets contiennent les médias, les calques organisent une image {#tabs}

Un espace de travail peut contenir des images, vidéos, GIF et modèles 3D dans des onglets séparés. Importer un autre média lorsqu’un média est ouvert ajoute normalement un onglet. Sélectionnez un onglet pour retrouver ses annotations et messages. Les calques appartiennent à une image ; ce ne sont pas les onglets exportés dans des dossiers distincts.

Sauvegardez l’espace de travail avant de fermer les onglets à conserver. Un export contient les onglets ouverts, avec leurs fichiers utiles dans des dossiers séparés. Le projet sauvegardé constitue la copie modifiable pour reprendre plus tard.

## Trois portées de messages {#messages}

| Emplacement du texte | Portée | Exemple |
| --- | --- | --- |
| Message global, en haut | Tous les onglets de l’espace | Garder le même style visuel partout. |
| Message général de l’image, vidéo ou modèle | L’ensemble de ce média | Réchauffer l’éclairage de cette scène. |
| Message de la correction sélectionnée | Une zone, un arrêt sur image ou une annotation temporelle | Déplacer cette icône à droite du titre. |

Les messages généraux sont des consignes utiles même sans correction dessinée. Ils font partie des prompts générés dans les exports IA. Les exports Humain conservent les textes d’annotation sans fichier de prompt. Changer de langue traduit les formulations générées, pas les textes saisis.

## Regrouper les demandes liées {#groups}

Créez un **cadre** lorsque plusieurs formes, notes ou références décrivent une même modification. Les éléments placés dans le cadre peuvent lui être liés ; vérifiez le cadre associé dans le panneau de sélection. Déplacer le cadre déplace ses éléments liés. Les calques permettent d’organiser la visibilité pendant l’édition d’une image.

Un cadre de regroupement vide reste dans la **sauvegarde**, mais est ignoré à l’**export** destinataire s’il ne contient rien de significatif. Ajoutez une consigne claire si son contour doit demander une modification. Un marquage de suppression dédié exprime déjà une demande de retrait.

## Naviguer sans modifier le média {#navigation}

Sur les images et vidéos, utilisez la molette pour zoomer et le clic droit glissé pour déplacer la vue du canvas. Le zoom change l’affichage, pas la résolution de l’image enregistrée. Utilisez **Ajuster**, lorsqu’il est proposé, pour retrouver la vidéo entière. Les [commandes 3D](doc:models#controls) sont différentes.

Si un changement d’onglet semble faire disparaître un message, cessez l’édition et [vérifiez les possibilités de récupération](doc:troubleshooting#recovery). N’écrasez pas votre unique projet pendant la recherche du problème.
