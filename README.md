# StyleUp

Application mobile de mode (React Native + Expo, JavaScript) : consulter et publier des vêtements, composer des tenues, gérer favoris, panier et commandes.

```
devmobile/
├── backend/            API REST de démo (json-server + json-server-auth, JWT)
│   ├── db.seed.json    données initiales (users, products, favorites, outfits, orders, conversations, messages)
│   │                   copiées dans db.json (non versionné) au premier `npm start` ; `npm run reset-db` pour repartir de zéro
│   └── routes.json     protection des routes (/users : seul le propriétaire peut lire/modifier)
└── frontend/           application Expo
    ├── App.js
    ├── assets/images/
    └── src/
        ├── components/     composants communs (AppButton, AppInput, FormError, Checkbox, Avatar, AuthLayout, TabBar)
        ├── context/        AuthContext (état global de connexion)
        ├── navigation/     RootNavigator (protection des écrans) + MainTabs (onglets)
        ├── screens/        Auth/, Profile/, Placeholder/ (+ Products/, Outfits/, Cart/, Orders/, Messages/ à venir)
        ├── services/       api.js (client REST commun) + authService.js
        ├── theme/          couleurs, espacements, ombres
        └── utils/          config (URL API), storage (AsyncStorage), validation
```

## Lancer le projet

Deux terminaux :

```bash
# 1. API REST (port 3000)
cd backend
npm install
npm start

# 2. Application
cd frontend
npm install
npx expo start
```

Scanner le QR code avec **Expo Go** (le téléphone doit être sur le même Wi-Fi que l'ordinateur).
L'adresse de l'API est déduite automatiquement de l'IP de l'ordinateur ; pour la forcer, créer `frontend/.env` :

```
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
```

Compte de démonstration : `demo@styleup.com` / `demo1234`.

## API REST (contrat commun)

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/register` | non | `{ email, password, firstName, lastName, ... }` → `{ accessToken, user }` |
| POST | `/login` | non | `{ email, password }` → `{ accessToken, user }` |
| GET | `/users/:id` | Bearer | profil de l'utilisateur connecté |
| PATCH | `/users/:id` | Bearer | mise à jour du profil (le mot de passe est haché par le serveur) |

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
