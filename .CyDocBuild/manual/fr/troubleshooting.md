---
id: troubleshooting
title: Résoudre les problèmes
description: Partir d’un symptôme, vérifier sa cause et confirmer la résolution.
section: Manuel
order: 100
parent: overview
sourceRevision: 1
previous: installation
next:
---

## Un collage ou dépôt n’importe rien {#import}

Vérifiez que le presse-papiers contient un vrai fichier ou une image, et pas seulement un chemin, et que le navigateur autorise son accès. Essayez le sélecteur avec le même fichier. Déposez sur le canvas principal pour un média, ou sur la zone de références de la correction sélectionnée pour une référence. Dans une intégration protégée, utilisez l’import permis par l’hôte ; les espaces CyAI autorisent l’ajout d’onglets.

**Résultat attendu :** un onglet média ou la bonne miniature de référence apparaît. Si une seule méthode échoue, conservez l’erreur exacte et la version du navigateur ou de l’application pour le signalement.

## La vidéo est noire ou illisible {#video}

Le conteneur MP4 ne précise pas son codec. Essayez la conversion locale d’aperçu compatible lorsqu’elle est proposée et attendez sa fin. Si l’aperçu reste illisible, relevez l’erreur ; essayez un extrait plus court exporté avec un codec accepté par le navigateur. Une vidéo volumineuse ou complexe peut dépasser la mémoire disponible pour la conversion locale.

**Résultat attendu :** la durée n’est pas nulle, l’image avance en lecture et une recherche affiche une autre image. N’annotez pas un aperçu noir en supposant que l’image sous-jacente est capturée.

## Un onglet 3D s’ouvre sans modèle {#models}

Lisez le message en bas de la vue 3D. Vérifiez WebGL 2, l’accélération graphique et les fichiers compagnons du modèle. Essayez un GLB autonome. Si la conversion réussit mais l’affichage échoue, mentionnez les deux étapes. Un modèle illisible aussi dans un autre éditeur peut être mal formé ou utiliser des fonctions non prises en charge.

**Résultat attendu :** une géométrie réelle apparaît et réagit à l’orbite. Changer le mode d’affichage ou masquer les marquages aide à l’examiner, mais ne répare pas un fichier invalide. Renommer en .glb ne remplace pas une conversion.

## Des messages ou cadres semblent manquer {#recovery}

Vérifiez l’onglet actif, l’arrêt sélectionné, le mode d’édition, la visibilité des calques et la correction sélectionnée. Le message d’une image diffère du message global. L’export peut omettre volontairement un cadre de regroupement vide ; la sauvegarde doit le garder.

Avant de poursuivre, conservez une copie distincte du projet courant. Si disponible, utilisez **Reprendre** ou la récupération de bureau, puis comparez tous les onglets. Rouvrez une copie .cyannota connue. La récupération ne peut recréer un texte absent de toutes les copies. Signalez l’onglet, le mode et la méthode de sauvegarde concernés sans écraser votre unique élément d’analyse.

**Résultat attendu :** chaque onglet retrouve son bon message et ses marquages après un aller-retour et après réouverture d’une sauvegarde.

## La sauvegarde ou copie du paquet échoue {#save}

Ouvrir Exporter ne fait que préparer : choisissez l’action finale d’enregistrement ou de copie. Vérifiez l’espace disque, les droits sur la destination et tout le message d’erreur. Attendez la fin de l’encodage et terminez ou annulez une session de peinture 3D active. Si le presse-papiers échoue, enregistrez le paquet et joignez le fichier. Les téléchargements navigateur et le presse-papiers de fichiers diffèrent de l’application de bureau.

**Résultat attendu :** un fichier non vide existe et se rouvre, ou l’application destinataire accepte l’archive copiée. Fermer une fenêtre ou copier un prompt ne constitue pas une sauvegarde du projet.

## L’aide est vide ou la recherche de mise à jour échoue {#help}

Pour l’aide locale, gardez Documentation.html et tout DocData ensemble. Recopiez le manuel complet si un script ou média manque. La recherche de mise à jour nécessite une connexion ; un état hors ligne ou en erreur ne confirme pas que la version est la dernière. Une installation gérée sans son moteur de mise à jour doit être réparée avec son setup.

Si le problème persiste, [ouvrez un ticket](https://github.com/MrMybal/CyAnnota/issues) avec la version, la plateforme, les étapes, le résultat attendu et l’erreur exacte. Utilisez un petit exemple destiné à être public et examinez les pièces jointes.
