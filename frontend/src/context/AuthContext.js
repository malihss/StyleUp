import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

import * as authService from '../services/authService';
import { setAuthToken, setUnauthorizedHandler } from '../services/api';
import * as storage from '../utils/storage';

// État global d'authentification (Context API + useReducer).
// Toute l'application peut lire l'utilisateur connecté avec le hook useAuth().

const AuthContext = createContext(null);

const initialState = {
  isLoading: true, // vrai pendant la lecture du stockage local au démarrage
  user: null,
  token: null,
  onboardingDone: false,
  preferences: storage.DEFAULT_PREFERENCES,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'RESTORE':
      return { ...state, ...action.payload, isLoading: false };
    case 'SIGN_IN':
      return { ...state, user: action.user, token: action.token };
    case 'SIGN_OUT':
      return { ...state, user: null, token: null };
    case 'UPDATE_USER':
      return { ...state, user: action.user };
    case 'ONBOARDING_DONE':
      return { ...state, onboardingDone: true };
    case 'SET_PREFERENCES':
      return { ...state, preferences: action.preferences };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    await storage.clearSession();
    dispatch({ type: 'SIGN_OUT' });
  }, []);

  // Si l'API répond 401 (token expiré ou invalide), on déconnecte automatiquement.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  // Au démarrage : restauration de la session et des préférences depuis AsyncStorage.
  useEffect(() => {
    async function bootstrap() {
      const [session, onboardingDone, preferences] = await Promise.all([
        storage.getSession(),
        storage.isOnboardingDone(),
        storage.getPreferences(),
      ]);

      let user = session?.user ?? null;
      let token = session?.token ?? null;

      if (token && user) {
        setAuthToken(token);
        try {
          // On vérifie que le token est toujours valide et on rafraîchit le profil.
          user = await authService.getProfile(user.id);
          await storage.saveSession({ token, user });
        } catch (error) {
          if (error.status === 401) {
            user = null;
            token = null;
          }
          // Erreur réseau : on garde la session en cache (mode hors ligne).
        }
      }

      dispatch({ type: 'RESTORE', payload: { user, token, onboardingDone, preferences } });
    }
    bootstrap();
  }, []);

  const startSession = useCallback(
    async ({ token, user }, email) => {
      setAuthToken(token);
      await storage.saveSession({ token, user });
      if (state.preferences.rememberEmail) {
        await storage.saveLastEmail(email.trim().toLowerCase());
      } else {
        await storage.clearLastEmail();
      }
      dispatch({ type: 'SIGN_IN', token, user });
    },
    [state.preferences.rememberEmail],
  );

  const signIn = useCallback(
    async (email, password) => {
      const session = await authService.login(email, password);
      await startSession(session, email);
    },
    [startSession],
  );

  const signUp = useCallback(
    async (form) => {
      const session = await authService.register(form);
      await startSession(session, form.email);
    },
    [startSession],
  );

  const updateProfile = useCallback(
    async (changes) => {
      const user = await authService.updateProfile(state.user.id, changes);
      await storage.saveSession({ token: state.token, user });
      dispatch({ type: 'UPDATE_USER', user });
      return user;
    },
    [state.user, state.token],
  );

  const changePassword = useCallback(
    (currentPassword, newPassword) =>
      authService.changePassword(state.user.id, state.user.email, currentPassword, newPassword),
    [state.user],
  );

  const completeOnboarding = useCallback(async () => {
    await storage.setOnboardingDone();
    dispatch({ type: 'ONBOARDING_DONE' });
  }, []);

  const updatePreferences = useCallback(
    async (changes) => {
      const preferences = { ...state.preferences, ...changes };
      await storage.savePreferences(preferences);
      if (changes.rememberEmail === false) {
        await storage.clearLastEmail();
      }
      dispatch({ type: 'SET_PREFERENCES', preferences });
    },
    [state.preferences],
  );

  const value = useMemo(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.token && state.user),
      signIn,
      signUp,
      signOut,
      updateProfile,
      changePassword,
      completeOnboarding,
      updatePreferences,
    }),
    [state, signIn, signUp, signOut, updateProfile, changePassword, completeOnboarding, updatePreferences],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>.');
  }
  return context;
}
