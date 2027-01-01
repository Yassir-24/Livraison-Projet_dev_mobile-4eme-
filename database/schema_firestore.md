# Schéma Firestore
- `users/{uid}` : uid, email, nom, shopName, role (`client`/`admin`), active, telephone, ville, adresse, createdAt.
- `colis/{id}` : code unique, ownerUid, destinataire, telephone1, telephone2, adresse, ville, categorie, prix, note, ouvrirColis, essayage, echange, colisEchangeId, status, createdAt, updatedAt, updatedBy.
- `paiements/{id}` : clientEmail, montant, type, status, adminUid, createdAt.
- `notifications/{id}` : userUid, colisId, title, message, read, createdAt.

Statuts : `en_attente`, `confirme`, `expedie_au_centre`, `mise_en_distribution`, `livre`, `retour`, `annule`, `rembourse`.

Pour créer le premier admin : créer un compte normalement, puis dans Firebase Console modifier `users/{uid}` : `role=admin`, `active=true`. Ne pas donner le droit aux clients de modifier ces deux champs.

## Exemple de données (à créer dans Firebase Console)

`users/ADMIN_UID`
```json
{"uid":"ADMIN_UID","email":"admin@exemple.ma","nom":"Administrateur","shopName":"Administration","role":"admin","active":true}
```

`users/CLIENT_UID`
```json
{"uid":"CLIENT_UID","email":"client@exemple.ma","nom":"Client Exemple","shopName":"Boutique Atlas","role":"client","active":true,"telephone":"0612345678","ville":"Casablanca","adresse":"Maarif"}
```

`colis/ID_AUTO`
```json
{"code":"COL-EXEMPLE-001","ownerUid":"CLIENT_UID","destinataire":"Sara Exemple","telephone1":"0611223344","telephone2":"0522001122","adresse":"Maarif, Casablanca","ville":"Casablanca","categorie":"Vêtement","prix":250,"note":"Appeler avant livraison","ouvrirColis":true,"essayage":false,"echange":false,"status":"en_attente"}
```

Les valeurs `ADMIN_UID` et `CLIENT_UID` sont des exemples : remplace-les par les UID réels des comptes Firebase.
