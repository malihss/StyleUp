import { ApiError, request } from './api';
import { sortByNewest } from '../utils/productFilters';
import { getExternalProduct, getExternalProducts, isExternalId } from './externalCatalogService';

// Endpoints REST du catalogue (collection `products` de json-server, voir backend/db.seed.json).
// Aucun endpoint spécifique n'est ajouté : ce sont les routes standard de json-server.
//   GET    /products                 -> toutes les annonces
//   GET    /products?userId=:id      -> annonces d'un utilisateur
//   GET    /products/:id             -> détail
//   POST   /products                 -> publication (token obligatoire)
//   PATCH  /products/:id             -> modification (réservée au propriétaire)
//   DELETE /products/:id             -> suppression (réservée au propriétaire)
//
// Protection côté serveur : backend/routes.json applique la règle /640 (json-server-auth) :
// lecture pour tout utilisateur connecté, écriture uniquement si `userId` = utilisateur du token.
//
// Forme d'une annonce :
//   { id, userId, title, description, price (MAD), category, size, color, condition,
//     image (data URI JPEG ou URL), seller: { id, firstName, lastName, city, memberSince }, createdAt }
// Les infos du vendeur sont copiées dans l'annonce : /users/:id est privé (seul le propriétaire
// peut le lire), un acheteur ne pourrait donc pas les récupérer autrement.

// Messages plus parlants pour les erreurs propres aux annonces.
async function call(path, options) {
  try {
    return await request(path, options);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 403) throw new ApiError('Vous ne pouvez modifier que vos propres annonces.', 403);
      if (error.status === 404) throw new ApiError("Cette annonce n'existe plus.", 404);
    }
    throw error;
  }
}

// Annonces des utilisateurs (json-server) + articles de la Boutique UK (API DummyJSON).
// Si la boutique externe ne répond pas, on affiche quand même les annonces des utilisateurs.
export async function getProducts() {
  const [local, external] = await Promise.allSettled([call('/products'), getExternalProducts()]);
  if (local.status === 'rejected') throw local.reason;
  const externalProducts = external.status === 'fulfilled' ? external.value : [];
  return [...sortByNewest(local.value ?? []), ...externalProducts];
}

export async function getMyProducts(userId) {
  const products = await call(`/products?userId=${encodeURIComponent(userId)}`);
  return sortByNewest(products ?? []);
}

export const getProduct = (id) =>
  isExternalId(id) ? getExternalProduct(id) : call(`/products/${encodeURIComponent(id)}`);

// `fields` : { title, description, price (nombre), category, size, color, condition, image }
export function createProduct(fields, user) {
  return call('/products', {
    method: 'POST',
    body: {
      ...fields,
      userId: user.id,
      seller: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        city: user.address || '',
        memberSince: user.createdAt || null,
      },
      createdAt: new Date().toISOString(),
    },
  });
}

export const updateProduct = (id, fields) =>
  call(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { ...fields, updatedAt: new Date().toISOString() },
  });

export const deleteProduct = (id) => call(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
