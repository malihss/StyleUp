# API externe : Boutique UK (Channel3)

En plus des annonces publiées par les utilisateurs (API json-server), le catalogue affiche de vrais
articles de boutiques britanniques (Boden, Filippa K, Farfetch…) fournis par l'API REST **Channel3**
(https://trychannel3.com), avec les prix en livres sterling (`country: GB`, `currency: GBP`).

## Architecture

L'application ne contacte jamais Channel3 directement : la clé API reste secrète sur le serveur.

```
App  --GET /shop/products-->  notre API (backend/server.js + backend/channel3.js)  --POST /v1/search-->  Channel3
```

| Route (notre API) | Auth | Rôle |
|---|---|---|
| GET `/shop/products` | Bearer (utilisateur connecté) | articles de la Boutique UK (20 par catégorie) |
| GET `/shop/products/:id` | Bearer | détail d'un article |
| GET `/shop/image/:id` | — | miniature JPEG 800 px de la photo d'un article connu |

- `backend/channel3.js` : une recherche Channel3 par catégorie StyleUp (robes, hauts, pantalons, jupes,
  vestes, accessoires), puis conversion au format des annonces StyleUp : identifiant `uk-<id>`, prix en MAD
  (pour les filtres) et prix d'origine en £, prix barré si soldé, couleur la plus proche de la palette de l'app,
  marque, image principale, boutique et lien d'achat.
- **Crédits** : 1 000 recherches gratuites par mois. Les résultats sont gardés en cache 12 h
  (`backend/.channel3-cache.json`, non versionné) : 6 recherches par rafraîchissement.
- **Photos** : les photos d'origine des boutiques sont très lourdes (jusqu'à 2600 px, 800 Ko).
  `backend/imageProxy.js` (bibliothèque `sharp`) les réduit à 800 px en JPEG (≈ 25 Ko) et les garde
  dans `backend/.image-cache/` (non versionné). On choisit de préférence la photo du produit sur fond uni.
- **Photo absente ou cassée** : le composant `frontend/src/components/ProductImage.js` affiche une image
  de remplacement (cintre + « Photo indisponible »), avec un indicateur pendant le chargement.
  Il est utilisé pour toutes les annonces (catalogue, détail, mes annonces).
- Si Channel3 ne répond pas, les annonces des utilisateurs restent affichées.
- Ces articles ne sont modifiables par personne (`userId: null`). La fiche propose « Voir sur <boutique> ».
- Frontend : `src/services/externalCatalogService.js`, fusion dans `getProducts()` / `getProduct()`.
- Tests : `cd backend && npm test`.

## Configuration (chaque membre)

La clé n'est **pas** sur GitHub. Demander la clé au chef de projet, puis créer le fichier `backend/.env` :

```
CHANNEL3_API_KEY=la_clé_reçue
```

Sans ce fichier, l'application fonctionne normalement mais sans la Boutique UK.
