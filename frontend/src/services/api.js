import { API_URL, REQUEST_TIMEOUT_MS } from '../utils/config';

// Client REST commun à toute l'application.
// Les autres modules (produits, tenues, panier, messages) peuvent réutiliser `request`.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = problème réseau
  }
}

// Traduction des messages renvoyés par json-server-auth.
const SERVER_MESSAGES = {
  'Email already exists': 'Un compte existe déjà avec cet email.',
  'Cannot find user': 'Email ou mot de passe incorrect.',
  'Incorrect password': 'Email ou mot de passe incorrect.',
  'Email format is invalid': "Le format de l'email est invalide.",
  'Password is too short': 'Le mot de passe est trop court.',
  'Email and password are required': "L'email et le mot de passe sont obligatoires.",
};

let authToken = null;
let onUnauthorized = null;

// Appelé par AuthContext après connexion / déconnexion.
export function setAuthToken(token) {
  authToken = token;
}

// AuthContext enregistre ici la fonction à appeler quand le token est refusé (session expirée).
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  const sendToken = auth && authToken;
  if (sendToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  // AbortController : on annule la requête si le serveur ne répond pas à temps.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const message =
      error.name === 'AbortError'
        ? 'Le serveur ne répond pas. Réessayez plus tard.'
        : 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    if (response.status === 401 && sendToken && onUnauthorized) {
      onUnauthorized();
      throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', 401);
    }
    const raw = typeof data === 'string' ? data : data?.message;
    throw new ApiError(SERVER_MESSAGES[raw] || `Erreur du serveur (${response.status}).`, response.status);
  }

  return data;
}
