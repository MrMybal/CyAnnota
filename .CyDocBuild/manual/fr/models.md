---
id: models
title: Vues 3D et demandes peintes
description: Marquer des zones approximatives du mesh depuis des vues caméra claires.
section: Manuel
order: 60
parent: workspace
sourceRevision: 1
previous: videos
next: sharing
---

## Importer un modèle {#import}

GLB est le format autonome le plus simple. Un glTF peut dépendre de buffers et textures séparés : fournissez ses fichiers compagnons lorsqu’ils sont demandés. Les FBX, OBJ et fichiers pris en charge de la famille USD peuvent être convertis localement en GLB. Certains matériaux et fonctions de format peuvent se perdre ; vérifiez le résultat. Les fichiers .blend nécessitent Blender lui-même ; exportez un GLB depuis Blender avant l’import.

Le lecteur nécessite WebGL 2. Un contexte graphique indisponible ou un fichier non pris en charge doit produire une erreur ; consultez le [dépannage 3D](doc:troubleshooting#models). Un onglet ouvert ne suffit pas à confirmer l’affichage de la géométrie.

## Commandes caméra et pinceau {#controls}

| Entrée | Résultat |
| --- | --- |
| Clic molette glissé | Déplacer la vue |
| Clic droit glissé | Tourner en orbite autour du modèle |
| Molette | Zoomer |
| Clic gauche glissé pendant une annotation | Peindre la zone marquée |
| Ctrl + clic gauche glissé pendant une session | Effacer la peinture |

Le rappel en haut à gauche affiche ces commandes. **Texturé**, **Solide** et **Wireframe** changent l’affichage. **Masquer annotations** permet d’examiner le modèle sans retirer les demandes sauvegardées.

## Tutoriel : une demande sur plusieurs faces {#paint}

```steps
{"items":[{"title":"Choisir le type de demande","body":"Choisissez Faire quelque chose ici, Supprimer cette zone, Changer la couleur ici ou Séparer le mesh ici.","result":"Une session d’annotation démarre avec la couleur initiale de cette action."},{"title":"Peindre depuis plusieurs vues","body":"Peignez avec le clic gauche. Tournez ou déplacez la vue et peignez une autre partie de la même demande. Effacez les débordements avec Ctrl + clic gauche glissé.","result":"Les traits appartiennent à une seule annotation. Les autres annotations s’estompent pendant le travail."},{"title":"Expliquer et terminer","body":"Rédigez la modification souhaitée et choisissez une couleur de remplacement si nécessaire. Choisissez Terminer l’annotation pour conserver la demande ou Annuler pour abandonner la session.","result":"Vous revenez à la navigation. Les marquages terminés restent translucides."}]}
```

La peinture désigne approximativement la zone concernée. Ce n’est pas une sélection stricte de faces, une limite de segmentation ni une opération de suppression, séparation ou recoloration du mesh réel. Le destinataire interprète le marquage avec votre texte.

## Donner un repère caméra {#camera}

Utilisez **Annoter cette vue** pour une demande liée à la caméra actuelle. **Enregistrer la vue caméra** conserve un point de vue à retrouver. Les caméras sont définies relativement au modèle ou mesh de référence, ce qui précise la vue voulue au-delà d’un simple marquage à l’écran.

Sélectionnez une correction sauvegardée pour examiner sa demande et sa commande de suppression. Effacer la peinture modifie la zone pendant une session ; supprimer la correction retire la demande entière. Terminez ou annulez une session active avant de sauvegarder, fermer ou changer d’espace de travail.
