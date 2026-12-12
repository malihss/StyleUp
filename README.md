# StyleUp

Application mobile de mode (React Native + Expo, JavaScript) : consulter et publier des vêtements, composer des tenues, gérer favoris, panier et commandes.

```
devmobile/
├── backend/            API REST de démo (json-server + json-server-auth, JWT)
│   ├── db.seed.json    données initiales (users, products, favorites, outfits, orders, conversations, messages)
│   │                   copiées dans db.json (non versionné) au premier `npm start` ; `npm run reset-db` pour repartir de zéro
│   └── routes.json     protection des routes (/users : propriétaire seul ; /products : lecture connectés, écriture propriétaire)
└── frontend/           application Expo
    ├── App.js
    ├── assets/images/
    └── src/
        ├── components/     composants communs (AppButton, AppInput, FormError, Checkbox, Avatar, AuthLayout, TabBar,
        │                   ProductCard, SearchBar, FilterSheet, ChipSelect, EmptyState)
        ├── context/        AuthContext (état global de connexion)
        ├── hooks/          useProductList (chargement des annonces)
        ├── navigation/     RootNavigator (protection des écrans) + MainTabs (onglets)
        ├── screens/        Auth/, Profile/, Home/, Products/ (catalogue), Placeholder/ (+ Outfits/, Cart/, Orders/, Messages/ à venir)
        ├── services/       api.js (client REST commun) + authService.js + productService.js + productImageService.js
        ├── theme/          couleurs, espacements, ombres
        └── utils/          config (URL API), storage (AsyncStorage), validation, productOptions/Filters/Validation, format, confirm
```

## Lancer le projet

Prérequis : Node.js 20 ou plus récent, et l'application **Expo Go** sur le téléphone (ou un émulateur Android / iOS).

Deux terminaux :

```bash
# Terminal 1 – API REST (port 3000)
cd backend
npm install
npm start

# Terminal 2 – Application
cd frontend
npm install
npx expo start
```

Scanner le QR code avec **Expo Go** (le téléphone doit être sur le même Wi-Fi que l'ordinateur).
L'adresse de l'API est déduite automatiquement de l'IP de l'ordinateur ; pour la forcer, créer `frontend/.env` :

```
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
```

Sur Windows, autoriser Node.js dans le pare-feu (réseau privé) si le téléphone n'atteint pas l'API.
Version web pour un test rapide : `npx expo start --web` (l'API doit tourner sur la même machine).

**Comptes de démonstration** (mot de passe `demo1234`) :

| Email | Annonces |
|---|---|
| `demo@styleup.com` | 3 |
| `sara@styleup.com` | 5 |

Se connecter avec l'un puis l'autre permet de vérifier qu'on ne peut modifier que ses propres annonces.

Remarque : `backend/db.json` est créé au premier `npm start` à partir de `db.seed.json`. Si vous aviez déjà un `db.json`
d'une version précédente, lancez `npm run reset-db` (dans `backend/`) pour charger les annonces de démonstration.

Tests unitaires : `cd frontend && npm test`.

## Fonctionnalités

- **Authentification et profil** (Étudiant 1) : Welcome, Login, Register, Profile, EditProfile, session conservée (AsyncStorage).
- **Catalogue** (Étudiant 2) : accueil (bienvenue, recherche, catégories, nouveautés), catalogue en grille de 2 colonnes,
  recherche par nom, filtres (catégorie, taille, couleur, prix), détail d'un vêtement avec infos du vendeur,
  publication avec photo de la galerie, modification et suppression de ses annonces (Profil → « Mes annonces »).
  Détails : `docs/etudiant2-catalogue.md`.

**Boutique UK (optionnel)** : créer `backend/.env` avec `CHANNEL3_API_KEY=...` (clé à demander au chef de projet, jamais sur GitHub). Voir `docs/api-externe-boutique-uk.md`.

## API REST (contrat commun)

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/register` | non | `{ email, password, firstName, lastName, ... }` → `{ accessToken, user }` |
| POST | `/login` | non | `{ email, password }` → `{ accessToken, user }` |
| GET | `/users/:id` | Bearer | profil de l'utilisateur connecté |
| PATCH | `/users/:id` | Bearer | mise à jour du profil (le mot de passe est haché par le serveur) |
| GET | `/products` , `/products?userId=:id` , `/products/:id` | Bearer | catalogue, annonces d'un utilisateur, détail |
| POST | `/products` | Bearer | publier une annonce (`userId` = utilisateur connecté) |
| PATCH / DELETE | `/products/:id` | Bearer | modifier / supprimer : **uniquement le propriétaire** (403 sinon) |

Le serveur (`backend/server.js`) ajoute une protection à json-server-auth : on ne peut modifier (PUT/PATCH) que ses propres annonces et son propre compte, et le propriétaire d'une ressource ne peut pas être changé.

Le token JWT expire au bout d'1 h : l'application déconnecte alors automatiquement l'utilisateur (réponse 401).

Les autres modules ajoutent leurs collections et données de test dans `backend/db.seed.json` et utilisent `request()` de `src/services/api.js`, qui ajoute le token, gère le délai d'attente et traduit les erreurs.

## Répartition

| Étudiant | Module | Branche |
|---|---|---|
| 1 | Authentification, profil, stockage local | `feature/auth-profile` |
| 2 | Catalogue, recherche, publication | `feature/catalog-products` |
| 3 | Favoris et tenues | `feature/outfits-favorites` |
| 4 | Panier et commandes | `feature/cart-orders` |
| 5 | Messagerie, navigation commune, intégration | `feature/messaging-integration` |

Pour brancher un écran : remplacer le `PlaceholderScreen` correspondant dans `src/navigation/MainTabs.js`, et déclarer les écrans de détail dans le groupe « connecté » de `src/navigation/RootNavigator.js`.
