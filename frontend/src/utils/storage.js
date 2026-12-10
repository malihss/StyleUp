import AsyncStorage from '@react-native-async-storage/async-storage';

// Stockage local (AsyncStorage). Aucun mot de passe n'est stocké ici.
const KEYS = {
  SESSION: '@styleup/session', // { token, user }
  ONBOARDING_DONE: '@styleup/onboardingDone', // l'écran d'accueil a déjà été vu
  PREFERENCES: '@styleup/preferences', // préférences de l'utilisateur
  LAST_EMAIL: '@styleup/lastEmail', // pré-remplissage de l'écran de connexion
};

export const DEFAULT_PREFERENCES = {
  rememberEmail: true,
  notifications: true,
};

async function readJson(key, fallback) {
  try {
    const value = await AsyncStorage.getItem(key);
    return value != null ? JSON.parse(value) : fallback;
  } catch {
    // Donnée corrompue ou stockage indisponible : on repart de la valeur par défaut.
    return fallback;
  }
}

async function writeJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const getSession = () => readJson(KEYS.SESSION, null);
export const saveSession = (session) => writeJson(KEYS.SESSION, session);
export const clearSession = () => AsyncStorage.removeItem(KEYS.SESSION);

export const isOnboardingDone = () => readJson(KEYS.ONBOARDING_DONE, false);
export const setOnboardingDone = () => writeJson(KEYS.ONBOARDING_DONE, true);

export async function getPreferences() {
  const saved = await readJson(KEYS.PREFERENCES, {});
  return { ...DEFAULT_PREFERENCES, ...saved };
}
export const savePreferences = (preferences) => writeJson(KEYS.PREFERENCES, preferences);

export const getLastEmail = () => readJson(KEYS.LAST_EMAIL, '');
export const saveLastEmail = (email) => writeJson(KEYS.LAST_EMAIL, email);
export const clearLastEmail = () => AsyncStorage.removeItem(KEYS.LAST_EMAIL);
