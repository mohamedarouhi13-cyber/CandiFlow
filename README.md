# CandiFlow

**Suivi de candidatures en React, disponible hors ligne.** Pour chaque poste, CandiFlow réunit l’annonce originale, le CV envoyé, les échanges avec le recruteur et la prochaine action à prévoir. L’application fonctionne sans compte en ligne et propose une interface en français et en anglais.

![Tableau de bord CandiFlow avec objectifs, statistiques et prochaines relances](docs/overview.png)

*Les captures utilisent des données fictives. Un nouvel espace commence vide.*

## Aperçu sur tablette et mobile

| Kanban sur tablette | Fiche sur mobile |
| :---: | :---: |
| <img src="docs/kanban-tablet.png" alt="Colonnes Kanban sur tablette" width="520"> | <img src="docs/mobile-editor.png" alt="Formulaire de candidature sur téléphone" width="250"> |

[Accueil](docs/start.png) · [Menu mobile](docs/menu.png) · [Liste et filtres](docs/mobile-list.png) · [Premier lancement](docs/dashboard.png)

## Fonctionnalités

| Besoin | Fonctionnement |
| --- | --- |
| Conserver une annonce | Import de captures et de PDF, extraction locale du texte et vérification des champs avant enregistrement |
| Organiser les candidatures | Huit statuts, historique, favoris, recherche et filtres par ville, contrat, mode de travail et compétence |
| Préparer un entretien | Versions de CV, comparaison des mots-clés, questions de préparation et lettre modifiable |
| Suivre les échéances | Agenda mensuel, rappels, liens de réunion et export vers un calendrier au format ICS |
| Mesurer les progrès | Objectif hebdomadaire, envois par période, réponses par source et taux d’acceptation |
| Récupérer ses données | Export Excel, impression PDF et sauvegarde JSON incluant les pièces jointes |

## Architecture technique

Le projet utilise **React 19, JavaScript et Vite**. Les données restent dans IndexedDB. La protection facultative utilise Web Crypto. Le service worker met en cache les fichiers de l’application pour le mode hors ligne.

| Module | Rôle |
| --- | --- |
| [App.jsx](src/App.jsx) et [Editor.jsx](src/Editor.jsx) | Navigation, état des candidatures et formulaire |
| [Detail.jsx](src/Detail.jsx) et [Insights.jsx](src/Insights.jsx) | Historique, statistiques et rappels |
| [data.js](src/data.js) et [vault.js](src/vault.js) | Persistance locale, validation des sauvegardes et chiffrement |
| [tools.js](src/tools.js) | Chargement à la demande de Tesseract.js, PDF.js et ExcelJS |
| [practice.js](src/practice.js) et [Coach.jsx](src/Coach.jsx) | Préparation locale et assistant facultatif |
| [data.test.js](data.test.js) | Tests des règles métier, de la validation et de la récupération |

## Installation

Avec Node.js 24 et Git, cloner le dépôt avec un compte autorisé puis installer les dépendances.

    git clone https://github.com/mohamedarouhi13-cyber/CandiFlow.git
    cd CandiFlow
    npm ci
    npm run dev

Ouvrir http://127.0.0.1:5174/ dans le même navigateur et le même profil. Utiliser npm.cmd si PowerShell bloque npm. Sur une installation déjà préparée, npm run dev suffit.

- npm test exécute les tests Node.
- npm run build prépare les ressources OCR et produit le dossier dist. La prévisualisation locale ne nécessite aucune publication.
- Ouvrir son espace puis choisir « Ajouter une candidature » pour créer la première fiche.

## Prise en main

1. Ajouter une candidature. Dans Documents, sélectionner Offre et déposer une capture. Cliquer sur Lire. Tesseract reconnaît les textes français et anglais. Les libellés « Entreprise: », « Poste: » et « Ville: » facilitent le remplissage. Vérifier les résultats avant de les enregistrer.
2. Joindre les versions du CV avec le type CV. Lire extrait le texte des images et PDF texte. Pour les PDF scannés, joindre une capture. Dans la fiche, marquer le CV réellement envoyé.
3. Séparer les compétences par des virgules. Préparation recherche les mots-clés dans le texte du CV. Ce pourcentage ne mesure pas les chances de recrutement. La lettre et les notes sont enregistrées avec la fiche, le texte extrait du CV reste temporaire.
4. Glisser une carte dans Kanban ou changer son statut au clavier. Ouvrir le poste pour lire son historique depuis cette version. Modifier permet de revenir au formulaire.
5. Suivi & RH sert à planifier les entretiens et relances. Les candidatures envoyées ou en attente ont une relance à J+7 par défaut. Calendrier permet d’activer les notifications et d’exporter un instantané ICS. La fiche peut ouvrir un brouillon de relance dans un logiciel de messagerie. Aucun e-mail n’est envoyé automatiquement.
6. Modifier l’objectif du lundi au dimanche et sélectionner une barre pour retrouver les entreprises. Les taux utilisent le statut actuel de chaque candidature.
7. Filtrer puis exporter en Excel ou choisir PDF → Enregistrer au format PDF dans la boîte d’impression. Seule la sauvegarde JSON inclut les fichiers joints.

## Confidentialité et limites

Les données IndexedDB dépendent du navigateur, du profil et de l’origine exacte. Les pièces jointes sont limitées à 10 Mo chacune et le volume total au quota du navigateur. Le stockage utilise un instantané complet, adapté à un usage personnel. Éviter les modifications simultanées dans plusieurs onglets.

Paramètres permet de protéger cet espace local avec un mot de passe et un code de récupération. Web Crypto chiffre alors les données IndexedDB. Conserver le code hors du navigateur et verrouiller ou recharger la page après utilisation. Le code ne permet pas de retrouver une base effacée. Pas de compte distant ni de synchronisation automatique.

Utiliser Paramètres → Sauvegarder tout avant un changement de navigateur. Le JSON contient les documents en clair, même si l’espace est protégé. Garder les exports privés et hors du dépôt Git. Restaurer une sauvegarde remplace les données existantes.

Les notifications dépendent des permissions, du système et de l’onglet ouvert. Elles peuvent afficher le poste et le nom de l’entreprise. Importer le fichier ICS dans un calendrier pour les rappels externes.

L’assistant optionnel utilise window.LanguageModel lorsque disponible. Le modèle peut nécessiter un téléchargement. Les modèles de lettre et exercices manuels restent utilisables sans IA. Relire toute proposition avant usage.

## Aperçu local et mode hors ligne

La page d’accueil apparaît dans un espace neuf. Cliquer sur le nom CandiFlow depuis le tableau de bord permet de la retrouver. Pour essayer la version installable dans un navigateur compatible, sans publication, exécuter

    npm run build
    npm run preview

Ouvrir http://127.0.0.1:4174/ puis Paramètres → Accès hors ligne. Attendre la confirmation de mise en cache avant de couper la connexion. Les ports 4174 et 5174 ont chacun leur propre stockage. Pour transférer des données privées, utiliser la sauvegarde JSON en lieu sûr. Ouvrir les fichiers HTML directement depuis le disque ne lance pas le service worker.

La commande de développement sur le port 5174 conserve le rechargement à chaud sans service worker. Pour prendre en compte une nouvelle version hors ligne, fermer les autres onglets de la prévisualisation et rouvrir le site. Les permissions de notification, les liens externes et le téléchargement initial du modèle IA dépendent du navigateur et du réseau.

[Guide du code en darija](docs/guide-darija.md)
