import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Port du serveur json-server (voir backend/package.json).
const API_PORT = 3000;

// Pendant le développement, le téléphone (Expo Go) doit joindre l'API sur l'ordinateur.
// Expo connaît l'adresse IP de l'ordinateur (hostUri = "192.168.x.x:8081"), on la réutilise.
function resolveHost() {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    return hostUri.split(':')[0];
  }
  // Émulateur Android : 10.0.2.2 pointe vers la machine hôte.
  if (Platform.OS === 'android') {
    return '10.0.2.2';
  }
  return 'localhost';
}

// EXPO_PUBLIC_API_URL (fichier .env) permet de forcer une autre adresse si besoin.
export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${resolveHost()}:${API_PORT}`;

// Durée maximale d'une requête avant d'afficher une erreur réseau.
export const REQUEST_TIMEOUT_MS = 10000;
