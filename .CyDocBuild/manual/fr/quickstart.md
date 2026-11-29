---
id: quickstart
title: Votre premier paquet annoté
description: Importer une image, expliquer une modification, sauvegarder et partager.
section: Manuel
order: 20
parent: overview
sourceRevision: 1
previous: overview
next: workspace
---

## Objectif et préparation {#prepare}

Vous allez créer une image annotée et un paquet lisible par une autre personne. Préparez un PNG, JPEG ou WebP et [ouvrez CyAnnota](https://mrmybal.github.io/CyAnnota/), ou lancez l’application installée. Aucun compte n’est nécessaire.

```image
{"id":"workspace-preview","src":"assets/workspace.png","alt":"Espace CyAnnota : onglets de médias en haut, outils à gauche, messages et calques à droite, import de médias au centre.","controls":"minimal"}
```

## Créer et vérifier le paquet {#walkthrough}

```steps
{"items":[{"title":"Ouvrir l’image","body":"Choisissez une image sur la planche vide, déposez-y le fichier ou collez une image copiée avec Ctrl+V.","result":"L’image remplit la planche et son nom apparaît dans un onglet.","troubleshooting":"Si le collage ne donne rien, choisissez le fichier. Consultez les [problèmes d’import](doc:troubleshooting#import)."},{"title":"Marquer une modification","body":"Choisissez l’outil rectangle, entourez la zone et rédigez une demande précise dans le champ de message. Par exemple : « Agrandir le titre et l’aligner sur le bord gauche de l’image. »","result":"Une correction numérotée et votre texte apparaissent ensemble."},{"title":"Ajouter du contexte","body":"Écrivez un message général pour cette image. Utilisez Message global pour les consignes concernant tous les onglets.","result":"Le message de l’image et celui de l’espace de travail ont des portées distinctes."},{"title":"Garder une copie modifiable","body":"Choisissez Sauver et terminez l’enregistrement du projet .cyannota. Repérez son emplacement.","result":"Un fichier de projet existe en dehors de l’application et peut être rouvert."},{"title":"Préparer le paquet à envoyer","body":"Choisissez Exporter, sélectionnez Humain ou IA et examinez le contenu. Enregistrez le ZIP ou utilisez le presse-papiers ZIP sur les systèmes de bureau compatibles.","result":"Humain conserve les retours écrits sans prompt. IA ajoute des prompts générés contenant les consignes générales et individuelles.","troubleshooting":"Ouvrir le panneau d’export ne crée pas encore de fichier. Utilisez son action finale d’enregistrement ou de copie et attendez la fin."}]}
```

## Avant l’envoi {#review}

Rouvrez le projet sauvegardé avec **Ouvrir** et vérifiez votre message. Pour contrôler le paquet destinataire, examinez son image annotée et, en mode IA, son prompt. Joignez le paquet réel au partage ; un prompt copié seul ne contient pas les médias. Continuez avec les [onglets et portées des messages](doc:workspace) ou les [outils image](doc:images).
