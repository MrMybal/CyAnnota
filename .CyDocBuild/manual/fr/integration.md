---
id: integration
title: Utiliser CyAnnota dans une autre application
description: Comprendre Envoyer, Fermer, les médias liés et les aperçus.
section: Manuel
order: 90
parent: sharing
sourceRevision: 1
previous: sharing
next: installation
---

## Envoyer ou fermer {#embedded}

Une application hôte peut ouvrir CyAnnota dans un cadre intégré ou une fenêtre séparée. Sa session peut remplacer les actions habituelles de sauvegarde/export par **Options**, **Envoyer** et **Fermer**. Options règle le résultat. Envoyer le prépare et le renvoie à l’hôte ; attendez son acceptation. Fermer quitte sans transmettre de nouveau résultat. L’hôte choisit le stockage des pièces jointes et révisions de projet.

Dans une session d’espace de travail **CyAI** (providerId cyai), coller ou importer un média sur une planche vide la remplit. Si un média existe déjà, l’import s’ouvre à côté dans un nouvel onglet. Le média lié initial est conservé. Les autres fournisseurs de média lié peuvent verrouiller l’import ou le remplacement pour protéger leur pièce jointe. Un refus est alors intentionnel ; ouvrez un espace autonome pour des médias sans rapport.

## Archives et fichiers directs {#results}

Le SDK d’intégration autonome propose trois résultats : **archive** remet une pièce jointe projet/ZIP, **direct** remet les fichiers structurés et le document sans obliger l’hôte à relire un ZIP, et **both** fournit les deux représentations. Elles décrivent le même travail. Ce sont des options d’intégration, pas trois modes d’annotation distincts.

Les projets incluent un manifeste léger et une miniature pour les cartes de pièces jointes. Une carte peut afficher la première image disponible, le nombre d’onglets et d’annotations. L’aperçu est un résumé ; rouvrez le projet pour examiner tous les médias et messages.

## Pour les développeurs de l’hôte {#sdk}

Le SDK se trouve dans public/cyannota-integration.js. Sa méthode open configure l’éditeur ; onSend reçoit le résultat et archiveFile crée une pièce jointe depuis un résultat archive. readPackage lit un projet avec la dépendance JSZip de l’hôte ; readDocument et summarizeDocument exploitent les données structurées. mountPreview affiche une carte et renvoie sa fonction de nettoyage.

Consultez le [contrat et les exemples d’intégration maintenus](https://github.com/MrMybal/CyAnnota/tree/main/integrations) pour la version du protocole, les contrôles d’origine, limites, champs et déclarations TypeScript. Ces guides sources liés nécessitent une connexion ; l’explication de ce manuel reste locale. Le guide séparé de création par IA concerne les outils produisant des annotations, pas des consignes obligatoires pour annoter manuellement.
