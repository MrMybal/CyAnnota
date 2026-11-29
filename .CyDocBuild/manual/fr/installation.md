---
id: installation
title: Lancer CyAnnota et ouvrir l’aide
description: Comprendre les éditions navigateur, Windows et Linux locale.
section: Manuel
order: 80
parent: overview
sourceRevision: 4
previous: integration
next: troubleshooting
---

## Édition navigateur {#browser}

Ouvrez [CyAnnota dans un navigateur de bureau récent](https://mrmybal.github.io/CyAnnota/). Importez les médias, annotez puis téléchargez une sauvegarde ou un export. Node.js n’est pas nécessaire à l’utilisation. Le traitement s’effectue sur l’appareil local ; la conversion vidéo utilise WebAssembly et de la mémoire disponible, la 3D nécessite WebGL 2. Le collage dépend des permissions du navigateur et des types fournis par l’application source.

L’application hébergée doit charger ses ressources. Le manuel exporté est distinct : il s’ouvre depuis un dossier local sans serveur.

## Édition Windows {#windows}

Utilisez les [releases Windows publiées](https://github.com/MrMybal/CyAnnota/releases). La version 0.4.6 propose le setup CyInstaller et le ZIP portable autonome. Node.js sert à compiler, pas à exécuter l’application empaquetée.

Le nouvel installateur géré 0.4.6 utilise CyInstaller pour les vérifications de mise à jour, l’installation et le retour arrière. Pour migrer depuis une ancienne installation NSIS, sauvegardez le travail et faites une copie du profil. Installez dans l’emplacement vide distinct proposé par le nouvel installateur, puis vérifiez la reprise avant de retirer l’ancienne copie. Évitez de lancer les deux copies sur le même profil.

## Édition Linux {#linux}

La compilation Linux x64 locale s’installe par défaut pour votre utilisateur, sans droits administrateur. Sa destination habituelle est ~/.local/opt/CyAnnota-CyInstaller. Lancez le setup avec votre utilisateur normal. Une destination système reste facultative et nécessite le droit de la modifier. Les anciennes installations /opt ne sont pas déplacées silencieusement.

Le lanceur utilise Electron avec son sandbox par namespaces lorsque la configuration Linux le permet. Si Linux bloque ce mécanisme ou si des bibliothèques graphiques manquent, CyAnnota ouvre son éditeur local dans le navigateur par défaut installé. Ce navigateur garde son propre sandbox. Ce repli ne nécessite ni permission Chromium particulière, ni commande sudo, ni changement de politique de sécurité. Les médias et traitements restent sur l’ordinateur ; l’hôte local n’est accessible que par son adresse de session sur la boucle locale.

En mode navigateur, Fermer l’application sauvegarde un point de reprise avant d’arrêter l’hôte local. Gardez la page ouverte jusqu’à confirmation. Enregistrez un fichier .cyannota modifiable pour une sauvegarde indépendante. Un navigateur peut limiter l’export de fichiers par presse-papiers : enregistrez le ZIP et joignez le fichier. Le collage de texte et d’images suit ses permissions. Sans sélecteur de sauvegarde disponible, une demande de nom affiche le dossier local de destination.

Les paquets portables Linux suivent le même choix de lancement. Extrayez le ZIP généré dans un dossier accessible en écriture, lancez ./cyannota et déplacez toujours tout le dossier. Configuration, projets et cache des points de reprise/sources restent dans UserData. Un ancien profil Electron est conservé intact ; rouvrez un projet .cyannota sauvegardé pour reprendre un ancien travail natif en mode navigateur.

Le .deb s’installe avec APT depuis le fichier local téléchargé et vérifié. Il utilise une installation système, avec les droits nécessaires à APT ; chaque utilisateur garde son profil XDG. Ses mises à jour passent par CyInstaller et le .deb GitHub vérifié, sans ajout de dépôt APT éditeur. Pour éviter une installation système, choisissez le .run utilisateur ou le ZIP portable.

## ZIP portable autonome sous Windows {#portable}

Les sources actuelles prennent en charge un nouveau ZIP portable CyInstaller, distinct de l’ancien téléchargement .exe portable. Extrayez-le dans un dossier accessible en écriture et lancez CyAnnota.exe. Déplacez toujours le dossier entier. Son moteur ne met à jour que cette copie ; CyInstallerUpdate.exe ouvre également directement l’outil de mise à jour.

Réglages, points de reprise, cache et journaux restent dans UserData à l’intérieur du dossier. Les projets portables sont enregistrés par défaut dans UserData/data. Un dossier externe choisi reste externe. Fermez l’application avant de déplacer le dossier ; son emplacement de sauvegarde interne mémorisé suit le déplacement. Chaque copie extraite possède un profil indépendant.

Depuis un ancien exécutable portable, sauvegardez d’abord un projet .cyannota modifiable. Extrayez le nouveau ZIP séparément et ouvrez-y ce projet. L’ancien profil n’est ni importé ni supprimé automatiquement. Si une copie portable gérée est endommagée, restaurez séparément une archive de confiance et transférez explicitement UserData. Conservez une sauvegarde indépendante du projet.

Le ZIP portable Linux est également pris en charge par son lanceur sans privilèges, décrit ci-dessus.

## Mises à jour et travail en cours {#updates}

La version figure sous le logo. L’édition Web peut signaler une nouvelle release GitHub ; les installations de bureau gérées utilisent CyInstaller. Ouvrir sa fenêtre de mise à jour ne ferme pas à lui seul le travail. Terminez d’abord les exports et sessions de peinture. La fermeture de bureau crée un point de reprise ; en cas d’échec, l’éditeur reste ouvert avec une explication.

Une vérification hors connexion ne prouve pas l’absence de nouvelle version. Réessayez une fois connecté. Gardez une sauvegarde .cyannota externe avant de changer de version.

Le mode GitHub utilise le dépôt configuré, HTTPS et les empreintes SHA-256. Il n’ajoute pas de signature cryptographique éditeur. Une copie ayant déjà adopté Ed25519 ou une autorité racine refuse le retour au mode GitHub par une mise à jour ordinaire ; conservez sa politique ou utilisez une nouvelle installation distincte, puis rouvrez une sauvegarde indépendante.

## Aide hors ligne {#offline-help}

Choisissez **Aide** ou appuyez sur **F1**. Les paquets de bureau incluent un manuel local ; les compilations navigateur servent le même lecteur à côté de l’application. Vous pouvez également ouvrir Documentation/Documentation.html dans un dossier de distribution complet. Gardez DocData à côté et copiez le dossier entier pour transporter le manuel. L’anglais, le français, la recherche, l’illustration et les schémas sont disponibles hors ligne.
