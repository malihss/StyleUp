# Étudiant 1 – Authentification, profil et stockage local

## Écrans réalisés

| Écran | Fichier | Rôle |
|---|---|---|
| Welcome | `src/screens/Auth/WelcomeScreen.js` | Premier écran tant que l'utilisateur n'est pas connecté (carrousel, « Commencer » → inscription, « Se connecter » → connexion) |
| Login | `src/screens/Auth/LoginScreen.js` | Connexion, option « Se souvenir de mon email » |
| Register | `src/screens/Auth/RegisterScreen.js` | Inscription + acceptation des conditions |
| Profile | `src/screens/Profile/ProfileScreen.js` | Infos utilisateur, préférences, déconnexion |
| EditProfile | `src/screens/Profile/EditProfileScreen.js` | Modification du profil, de la photo (galerie ou appareil photo) et du mot de passe |

## Fonctionnement

- **Gestion d'état** : `src/context/AuthContext.js` (Context API + `useReducer`). Hook `useAuth()` pour lire `user`, `isAuthenticated`, `preferences` et appeler `signIn`, `signUp`, `signOut`, `updateProfile`, `changePassword`.
- **Protection des écrans** : `src/navigation/RootNavigator.js` ne déclare les écrans connectés que si `isAuthenticated` est vrai. À la déconnexion, ils disparaissent et l'utilisateur revient sur Welcome.
- **Photo de profil** : `src/services/imageService.js` (expo-image-picker + expo-image-manipulator). La photo est recadrée en carré, réduite à 400 px, compressée en JPEG puis envoyée en base64 dans le champ `avatar` du profil (`PATCH /users/:id`). Menu de choix : `src/components/PhotoSourceSheet.js`.
- **API REST** : `src/services/authService.js` (`/register`, `/login`, `/users/:id`). Le mot de passe n'est jamais conservé côté application.
- **Stockage local (AsyncStorage)** : `src/utils/storage.js`

| Clé | Contenu |
|---|---|
| `@styleup/session` | `{ token, user }` : session restaurée au redémarrage |
| `@styleup/preferences` | `{ rememberEmail, notifications }` |
| `@styleup/lastEmail` | email pré-rempli sur Login |

- **Gestion des erreurs** :
  - validation des champs (`src/utils/validation.js`) : champs obligatoires, format email, longueur et confirmation du mot de passe, téléphone ;
  - erreurs API traduites (identifiants incorrects, email déjà utilisé) ;
  - serveur injoignable ou délai dépassé (10 s) ;
  - session expirée (401) → déconnexion automatique.

## Tests fonctionnels effectués

| # | Scénario | Résultat attendu | OK |
|---|---|---|---|
| 1 | Lancement sans être connecté | Écran Welcome ; « Commencer » → Register, « Se connecter » → Login | ✅ |
| 2 | Login avec champs vides | « L'email est obligatoire. » / « Le mot de passe est obligatoire. » | ✅ |
| 3 | Login avec email mal formé | « Format d'email invalide » | ✅ |
| 4 | Login avec mauvais mot de passe | « Email ou mot de passe incorrect. » | ✅ |
| 5 | Register vide | Messages sur chaque champ + conditions | ✅ |
| 6 | Register, mots de passe différents | « Les mots de passe ne correspondent pas. » | ✅ |
| 7 | Register avec un email existant | « Un compte existe déjà avec cet email. » | ✅ |
| 8 | Register valide | Connecté, arrivée sur Accueil | ✅ |
| 9 | Profil → Modifier, téléphone invalide | « Numéro de téléphone invalide. » | ✅ |
| 10 | Modifier téléphone + adresse | Profil mis à jour (serveur + local) | ✅ |
| 11 | Changer le mot de passe avec un mauvais mot de passe actuel | « Le mot de passe actuel est incorrect. » | ✅ |
| 12 | Changer le mot de passe correctement | Reconnexion possible avec le nouveau mot de passe | ✅ |
| 13 | Relancer l'application | Toujours connecté (session restaurée) | ✅ |
| 14 | Déconnexion | Retour sur Welcome, session effacée, email pré-rempli sur Login | ✅ |
| 15 | Token invalide / expiré au démarrage | Retour automatique sur Welcome | ✅ |
| 16 | Profil → avatar → « Choisir dans la galerie » | Aperçu de la photo + rappel « N'oubliez pas d'enregistrer » | ✅ |
| 17 | Enregistrer la photo puis relancer l'app | Photo affichée sur le profil et conservée (≈ 25 Ko envoyés à l'API) | ✅ |
| 18 | « Supprimer la photo » puis enregistrer | Retour aux initiales | ✅ |

## Tests automatisés

`cd frontend && npm test` lance 10 tests unitaires sur la validation des formulaires
(`frontend/__tests__/validation.test.mjs`) : champs obligatoires, formats d'email invalides,
longueur et confirmation du mot de passe, téléphone, changement de mot de passe.

## Fiche individuelle de suivi

| Rubrique | Contenu |
|---|---|
| Nom et prénom | ............................................ |
| Rôle dans le projet | Étudiant 1 : authentification, profil et stockage local |
| Écrans / fonctionnalités réalisés | Welcome, Login, Register, Profile, EditProfile ; photo de profil (galerie / appareil photo) ; validation des formulaires ; gestion de session (connexion, déconnexion, session expirée) ; préférences ; écrans protégés ; thème bordeaux et composants communs (bouton, champ, erreur, logo, barre d'onglets) |
| API REST utilisées | `POST /register`, `POST /login`, `GET /users/:id`, `PATCH /users/:id` (json-server-auth, token JWT) |
| Stockage local | AsyncStorage : session, préférences, dernier email |
| Commits / liens GitHub | https://github.com/malihss/StyleUp/commits/feature/auth-profile |
| Tests effectués | 18 scénarios fonctionnels (tableau ci-dessus) + 10 tests unitaires (`npm test`) |
| Difficultés rencontrées et solutions | 1) Expo Go n'atteignait pas l'API : l'adresse IP de l'ordinateur change selon le réseau → l'URL de l'API est déduite automatiquement de l'adresse d'Expo (`src/utils/config.js`). 2) Page bleue dans Expo Go : compte Expo CLI différent de celui d'Expo Go → se connecter avec le même compte (ou lancer Expo hors-ligne). 3) Données personnelles dans `db.json` → seule la base de départ `db.seed.json` est versionnée. 4) Token expiré → réponse 401 interceptée dans `api.js` et déconnexion automatique. |
