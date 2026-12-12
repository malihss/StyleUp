# Étudiant 2 – Catalogue, recherche et publication des vêtements

## Écrans réalisés

| Écran | Fichier | Rôle |
|---|---|---|
| Home (onglet Accueil) | `src/screens/Home/HomeScreen.js` | Message de bienvenue, barre de recherche, catégories, Nouveautés, articles disponibles, bouton « Vendre » |
| Catalog | `src/screens/Products/CatalogScreen.js` | Tous les vêtements en grille de 2 colonnes, recherche par nom, panneau de filtres |
| ProductDetails | `src/screens/Products/ProductDetailsScreen.js` | Photo, nom, description, prix MAD, taille, couleur, catégorie, état, vendeur ; Modifier / Supprimer pour le propriétaire |
| ProductForm | `src/screens/Products/ProductFormScreen.js` | Publication **et** modification d'une annonce (photo galerie, validation) |
| MyListings | `src/screens/Products/MyListingsScreen.js` | Annonces de l'utilisateur connecté : modifier, supprimer (avec confirmation). Accessible depuis Profil → « Mes annonces » |

## Fichiers ajoutés

- Composants : `ProductCard`, `SearchBar`, `FilterSheet`, `ChipSelect`, `EmptyState` (`src/components/`)
- Services : `src/services/productService.js` (API REST), `src/services/productImageService.js` (photo galerie → base64)
- Hook : `src/hooks/useProductList.js` (chargement à chaque affichage de l'écran, erreur, « tirer pour rafraîchir »)
- Utilitaires : `productOptions.js` (catégories, tailles, couleurs, états), `productFilters.js` (recherche/filtres), `productValidation.js`, `format.js` (prix en MAD), `confirm.js`
- Tests : `__tests__/products.test.mjs`

## Fichiers existants modifiés (ajouts uniquement)

| Fichier | Modification |
|---|---|
| `src/navigation/MainTabs.js` | l'onglet `Home` utilise `HomeScreen` au lieu du placeholder |
| `src/navigation/RootNavigator.js` | 4 écrans déclarés : `Catalog`, `ProductDetails`, `ProductForm`, `MyListings` |
| `src/screens/Profile/ProfileScreen.js` | une ligne « Mes annonces » dans la carte « Mon compte » |
| `src/components/AppInput.js` | prop optionnelle `inputStyle` (hauteur du champ description) |
| `backend/routes.json` | règle `"/products*": "/640/products$1"` |
| `backend/db.seed.json` | 2e utilisateur de démo + 8 annonces d'exemple |
| `README.md` | routes `/products` dans le tableau de l'API |

## API REST utilisée (aucun endpoint inventé : routes standard json-server)

| Méthode | Route | Usage |
|---|---|---|
| GET | `/products` | catalogue, accueil |
| GET | `/products?userId=:id` | Mes annonces |
| GET | `/products/:id` | détail, pré-remplissage du formulaire |
| POST | `/products` | publication |
| PATCH | `/products/:id` | modification |
| DELETE | `/products/:id` | suppression |

Forme d'une annonce : `{ id, userId, title, description, price (MAD), category, size, color, condition, image (data URI JPEG), seller: { id, firstName, lastName, city, memberSince }, createdAt, updatedAt? }`.

Décisions :
- **Vendeur** : `/users/:id` est privé (seul le propriétaire peut le lire). Les infos publiques du vendeur (nom, ville, membre depuis) sont donc copiées dans l'annonce à la publication. Le téléphone n'est pas copié.
- **Droits** : `routes.json` applique la règle json-server-auth `/640` : lecture pour tout utilisateur connecté, écriture (POST/PATCH/DELETE) uniquement si `userId` = utilisateur du token. L'application masque aussi Modifier/Supprimer et refuse l'écran d'édition pour les annonces d'autrui.
- **Recherche et filtres** : faits côté application sur la liste chargée (fonctions pures testées dans `productFilters.js`).
- **Photo** : galerie uniquement, recadrée 4:5, réduite à 720 px, JPEG 65 % (≈ 50-90 Ko), stockée en base64 comme l'avatar.

## Données de démonstration

`npm run reset-db` (dans `backend/`) pour charger les nouvelles données. Comptes (mot de passe `demo1234`) :
`demo@styleup.com` (3 annonces) et `sara@styleup.com` (5 annonces). Les photos d'exemple sont des illustrations générées.

## Tests réellement exécutés

**Automatiques** : `cd frontend && npm test` → 27 tests, 0 échec (dont 17 nouveaux : validation du formulaire, recherche, filtres, fourchette de prix, format MAD, tri).

**API (backend réel json-server-auth, via curl)** :

| # | Scénario | Résultat |
|---|---|---|
| 1 | GET `/products` sans token | 401 |
| 2 | GET `/products`, `?userId=1`, `/products/1` avec token | 200 |
| 3 | POST avec son `userId` | 201 |
| 4 | POST avec le `userId` d'un autre | 403 |
| 5 | PATCH / DELETE de l'annonce d'un autre utilisateur | 403 (annonce inchangée) |
| 6 | PATCH / DELETE de sa propre annonce | 200 |

**Application (build web Expo + backend réel, navigateur Chromium 390×844)** : connexion, accueil, recherche « jean », catalogue (8 articles), filtres taille + prix (2 résultats), réinitialisation, erreur fourchette de prix, détail d'une annonce d'autrui (pas de bouton Modifier), détail de sa propre annonce, validation du formulaire vide, sélection de photo, publication complète, Mes annonces (uniquement ses annonces), modification (prix et titre), suppression avec confirmation depuis Mes annonces et depuis la fiche. Aucune erreur console.

**Non testé** : Expo Go sur téléphone / émulateur (iOS, Android), sélecteur de photo natif, boîtes de dialogue natives `Alert`, ouverture de l'écran d'édition sur l'annonce d'un autre (protégé côté serveur : test API n° 5).

## Photos des annonces de démonstration

Les 8 annonces de `backend/db.seed.json` utilisent de vraies photos libres de droits (licence Unsplash,
usage gratuit), réduites en 480×600 et stockées en base64 comme les photos publiées depuis l'app :
robe `o0Yy0gStZ5E`, jean `Tgbeg_lOuko`, pull `rz3sw-8VNCw`, veste `OhKUh4HI8Xk`, jupe `iG8DHxngQes`,
sac `zxPo13geJ5U`, t-shirt `l1Qx95KnqVg`, pantalon `2THdTdKs0yU` (page : `https://unsplash.com/photos/<id>`).
Pour les voir dans une base déjà créée : `cd backend && npm run reset-db` (remet aussi les comptes de démo).
