import { request } from './api';

// Boutique UK : vrais articles de boutiques britanniques (Boden, etc.) fournis par l'API Channel3.
// L'application ne contacte pas Channel3 directement : elle passe par notre serveur
// (backend/channel3.js), qui garde la clé secrète et convertit les articles au format
// des annonces StyleUp (prix en MAD pour les filtres + prix d'origine en £).
//
//   GET /shop/products       -> articles de la Boutique UK (token obligatoire)
//   GET /shop/products/:id   -> détail d'un article

export const EXTERNAL_PREFIX = 'uk-';

export const isExternalId = (id) => String(id).startsWith(EXTERNAL_PREFIX);

export async function getExternalProducts() {
  const products = await request('/shop/products');
  return products ?? [];
}

export const getExternalProduct = (id) => request(`/shop/products/${encodeURIComponent(id)}`);
