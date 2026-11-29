---
id: overview
title: CyAnnota
description: Choisir un parcours pour annoter des images, vidéos, GIF et modèles 3D.
section: Manuel
order: 10
sourceRevision: 1
previous:
next: quickstart
---

## Des retours visuels pour une personne ou une équipe {#about}

CyAnnota permet de montrer les changements souhaités sur une image, une vidéo, un GIF ou un modèle 3D. Marquez un emplacement, expliquez votre demande et partagez un paquet modifiable avec une personne, une équipe ou un outil d’IA. Les marquages expriment des demandes ; ils ne retouchent pas la vidéo ni le mesh d’origine.

Ce manuel décrit les **version 0.4.6, en bêta**. Les téléchargements publiés peuvent être plus anciens. Vérifiez la version sous le logo de l’application avant de comparer les commandes. L’édition navigateur traite les médias sur votre ordinateur ; elle télécharge ses ressources et consulte GitHub pour les nouvelles versions. Le manuel fonctionne lui-même hors ligne.

## Choisir un parcours {#getting-started}

| Votre objectif | Point de départ |
| --- | --- |
| Créer un premier paquet annoté | [Tutoriel de cinq minutes](doc:quickstart) |
| Organiser plusieurs médias et messages | [Espace de travail et onglets](doc:workspace) |
| Expliquer une modification sur une capture | [Outils image](doc:images) |
| Commenter une séquence ou une image précise | [Vidéo et GIF](doc:videos) |
| Marquer une zone approximative d’un mesh | [Retours 3D](doc:models) |
| Envoyer les fichiers adaptés au destinataire | [Sauvegarde et export](doc:sharing) |
| Lancer l’application ou résoudre un problème | [Installation](doc:installation) · [Dépannage](doc:troubleshooting) |

```diagram
{"type":"flow","title":"Du média au retour visuel","description":"Conservez un projet modifiable et préparez un paquet distinct pour le destinataire.","nodes":[{"id":"open","label":"Ouvrir un média","x":0,"y":0},{"id":"annotate","label":"Marquer et expliquer","x":220,"y":0},{"id":"save","label":"Sauver le projet modifiable","x":440,"y":0},{"id":"export","label":"Exporter pour un destinataire","x":440,"y":150}],"edges":[{"from":"open","to":"annotate"},{"from":"annotate","to":"save"},{"from":"annotate","to":"export"}]}
```

## Langues et aide {#help}

L’anglais est la langue par défaut. Choisissez **Français** dans l’application pour traduire son interface et les prompts générés. Les textes que vous avez rédigés restent inchangés. La langue du manuel se choisit séparément dans son lecteur. **Aide / F1** ouvre la rubrique adaptée depuis l’éditeur.

Recherchez dans ce manuel avec **Ctrl+K**. Utilisez l’arborescence ou les liens précédent/suivant pour suivre un parcours. Les images et schémas s’agrandissent dans cette fenêtre ; **Échap** ferme leur vue agrandie. Les favoris et notes personnelles du lecteur ne font pas partie du projet CyAnnota.

CyAnnota est sous licence **AGPL-3.0-only**. Le SDK d’intégration porte sa propre notice MIT ; le lecteur CyDoc est sous licence MIT. Ces licences de composants ne changent pas celle de l’application.
