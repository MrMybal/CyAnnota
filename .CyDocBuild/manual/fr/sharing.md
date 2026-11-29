---
id: sharing
title: Sauvegarder, exporter et partager
description: Garder un projet modifiable et choisir un paquet destinataire allégé.
section: Manuel
order: 70
parent: overview
sourceRevision: 1
previous: models
next: integration
---

## La sauvegarde est votre projet modifiable {#save}

**Sauver** écrit un projet .cyannota réouvrable contenant l’espace de travail, ses messages, annotations et médias sources. L’extension .cyannota désigne un projet fondé sur ZIP ; les .cyannota.zip et anciens paquets ZIP exportés restent ouvrables. La sauvegarde garde les structures d’édition comme les cadres de regroupement vides.

Utilisez **Ouvrir** pour reprendre un projet. Conservez un fichier en dehors du stockage du navigateur : un brouillon local ou point de reprise de bureau est utile, mais l’effacement des données de l’application peut le supprimer.

## L’export est destiné au destinataire {#export}

**Exporter** ouvre un panneau de préparation. Vérifiez le public, les options de média et le prompt s’il est proposé, puis utilisez l’action finale d’enregistrement ou de copie. Sur le bureau, la fenêtre native de sauvegarde s’ouvre à ce moment. Le dossier par défaut est Téléchargements jusqu’à ce qu’un enregistrement réussi mémorise un autre emplacement.

| Public | Retours écrits inclus | Fichiers de prompt |
| --- | --- | --- |
| Humain | Textes généraux et textes des annotations | Aucun |
| IA | Consignes générales et individuelles avec formulations structurées générées | Inclus dans la langue choisie |

Vos textes ne sont pas traduits automatiquement. Les consignes globales de l’espace et messages généraux des médias font partie des prompts IA même sans correction dessinée. Les cadres de regroupement vides sans contenu significatif sont omis des exports destinataires, tout en restant dans la sauvegarde.

```diagram
{"type":"flow","title":"Choisir le paquet","description":"Sauvegardez pour reprendre l’édition ; exportez selon le destinataire.","nodes":[{"id":"work","label":"Espace de travail annoté","x":0,"y":100},{"id":"master","label":"Sauver : sources et état d’édition","x":260,"y":0},{"id":"human","label":"Export Humain : retours écrits","x":260,"y":130},{"id":"ai","label":"Export IA : retours et prompts","x":260,"y":260}],"edges":[{"from":"work","to":"master"},{"from":"work","to":"human"},{"from":"work","to":"ai"}]}
```

## Maîtriser la taille du paquet {#size}

Un export organise les onglets ouverts en dossiers. L’optimisation des images peut réduire les gros paquets ; choisissez une qualité qui conserve la lisibilité des petits textes. Les sorties vidéo/GIF peuvent être rognées et compressées localement. Les arrêts sélectionnés exportent des images fixes sans nécessiter toute la séquence source.

Les exports destinataires omettent les vidéos originales sauf si vous cochez leur inclusion. La sauvegarde les garde pour la suite de l’édition. Un export allégé peut donc contenir moins de données que votre projet sauvegardé. Vérifiez que le destinataire dispose des références et médias nécessaires pour comprendre la demande.

## Fichiers, presse-papiers et aperçus {#clipboard}

Sur les systèmes de bureau compatibles, **Presse-papiers ZIP** copie une archive sans choisir d’abord un emplacement permanent. La copie après export est également disponible. Collez dans une destination acceptant les fichiers ; un champ purement textuel ne peut pas recevoir d’archive. Les permissions de téléchargement et de presse-papiers du navigateur peuvent limiter ces actions. Téléchargez normalement si la copie est indisponible.

Les noms d’export peuvent être numérotés pour éviter le remplacement d’un fichier existant. Vérifiez le chemin final ou le téléchargement avant de fermer. Un aperçu de projet peut montrer la première miniature, le nombre d’onglets et celui des annotations sans charger tous les médias. Les [éditeurs intégrés](doc:integration) peuvent envoyer directement leur résultat à l’application hôte.
