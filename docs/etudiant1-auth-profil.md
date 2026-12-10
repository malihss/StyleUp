# Étudiant 1 – Authentification, profil et stockage local

## Écrans réalisés

| Écran | Fichier | Rôle |
|---|---|---|
| Welcome | `src/screens/Auth/WelcomeScreen.js` | Accueil au premier lancement (carrousel + « Commencer ») |
| Login | `src/screens/Auth/LoginScreen.js` | Connexion, option « Se souvenir de mon email » |
| Register | `src/screens/Auth/RegisterScreen.js` | Inscription + acceptation des conditions |
| Profile | `src/screens/Profile/ProfileScreen.js` | Infos utilisateur, préférences, déconnexion |
| EditProfile | `src/screens/Profile/EditProfileScreen.js` | Modification du profil et du mot de passe |

## Fonctionnement

- **Gestion d'état** : `src/context/AuthContext.js` (Context API + `useReducer`). Hook `useAuth()` pour lire `user`, `isAuthenticated`, `preferences` et appeler `signIn`, `signUp`, `signOut`, `updateProfile`, `changePassword`.
- **Protection des écrans** : `src/navigation/RootNavigator.js` ne déclare les écrans connectés que si `isAuthenticated` est vrai. À la déconnexion, ils disparaissent et l'utilisateur revient sur Login.
- **API REST** : `src/services/authService.js` (`/register`, `/login`, `/users/:id`). Le mot de passe n'est jamais conservé côté application.
- **Stockage local (AsyncStorage)** : `src/utils/storage.js`

| Clé | Contenu |
|---|---|
| `@styleup/session` | `{ token, user }` : session restaurée au redémarrage |
| `@styleup/onboardingDone` | l'écran Welcome a déjà été vu |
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
| 1 | Premier lancement → « Commencer » | Écran Login, Welcome n'apparaît plus ensuite | ✅ |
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
| 14 | Déconnexion | Retour Login, session effacée, email pré-rempli | ✅ |
| 15 | Token invalide / expiré au démarrage | Retour automatique sur Login | ✅ |

## Commits suggérés (branche `feature/auth-profile`)

1. `chore: initialisation du projet Expo et de l'API json-server`
2. `feat(theme): palette et composants communs (bouton, champ, erreur)`
3. `feat(auth): client API REST et service d'authentification`
4. `feat(auth): stockage local AsyncStorage et AuthContext`
5. `feat(auth): écrans Welcome, Login et Register avec validation`
6. `feat(nav): navigation protégée et barre d'onglets`
7. `feat(profile): écrans Profil et Modification du profil`
8. `docs: README et fiche étudiant 1`
