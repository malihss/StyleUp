import { API_URL } from '../utils/config';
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

// Le serveur renvoie l'adresse de la miniature (/shop/image/...) : on la complète avec l'URL de l'API.
const withFullImageUrl = (product) =>
  product.image && product.image.startsWith('/') ? { ...product, image: `${API_URL}${product.image}` } : product;

export async function getExternalProducts() {
  const products = await request('/shop/products');
  return (products ?? []).map(withFullImageUrl);
}

export async function getExternalProduct(id) {
  return withFullImageUrl(await request(`/shop/products/${encodeURIComponent(id)}`));
}
