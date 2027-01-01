# Livraison — suite du projet

Cette version garde la structure Expo / React Native et Firebase du projet d'origine.

## Fonctionnalités client ajoutées
- Tableau de bord avec les compteurs de colis.
- Création d'un colis avec les champs du brief, les options ouvrir/essayage/échange et sélection du colis échangé.
- Liste des colis avec pagination de 10 éléments et consultation des détails / historique de statuts.
- Écran d'étiquettes : partage du récapitulatif d'un colis via le menu de partage du téléphone.
- Demande de remboursement avec montant et motif, puis suivi de la demande.
- Historique financier des versements et remboursements.
- Profil boutique modifiable.
- Notifications en direct et possibilité de les marquer comme lues.
- Demande de renvoi d'un colis retourné avec un nouveau destinataire. Le nouveau colis revient en attente de validation admin.

## Fonctionnalités admin
- Validation / annulation des colis entrants et mise à jour des statuts.
- Activation des comptes clients.
- Gestion des versements.
- Traitement des demandes de remboursement (approbation ou refus).
- Notifications créées lors des validations, changements de statut et opérations financières.

## Installation / lancement
- Conserver le `.env` Firebase du projet initial (il n'est pas inclus dans cette archive).
- Vérifier les variables `EXPO_PUBLIC_FIREBASE_*`.
- Lancer `npm install`, puis `npx expo start`.

## Configuration Firestore
- Déployer `firestore.rules` après vérification dans Firebase Console.
- Créer le premier compte admin depuis Firebase Authentication, puis créer / modifier son document `users/{uid}` avec `role: "admin"` et `active: true`.
- Les inscriptions normales restent des clients inactifs jusqu'à validation admin.
- `database/exemple_donnees.json` donne des exemples de structure. Remplacer les UID d'exemple par les vrais UID avant toute insertion.

## Limites à traiter avant production
- L'écran d'étiquettes partage pour le moment un récapitulatif texte. La génération de vrais PDF imprimables nécessite d'ajouter et configurer un module d'impression Expo compatible avec la version SDK installée.
- Les notifications sont en temps réel quand l'application est ouverte. Les notifications push quand elle est fermée nécessitent Expo Notifications + un service serveur (Firebase Cloud Functions).
- Le solde n'est pas calculé ici, car il faut définir précisément les frais de livraison, les commissions et les règles de règlement de la société.
- Les règles Firestore sont une base de travail à tester avec le Firebase Emulator Suite avant mise en production.
