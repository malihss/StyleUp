// Boutique UK : vrais articles de mode de boutiques britanniques, via l'API Channel3
// (https://trychannel3.com). La clé reste sur le serveur (fichier .env, jamais commité) :
// l'application passe par notre API (/shop/...) et ne voit jamais la clé.
//
// Crédits : 1 000 recherches gratuites par mois. Les résultats sont donc gardés en cache
// 12 h (en mémoire + fichier .channel3-cache.json) : 6 recherches par rafraîchissement.

const fs = require('fs');
const path = require('path');

const API_URL = 'https://api.trychannel3.com/v1';
const CACHE_FILE = path.join(__dirname, '.channel3-cache.json');
const CACHE_MS = 12 * 60 * 60 * 1000;
const TIMEOUT_MS = 15000;
const PREFIX = 'uk-';
const GBP_TO_MAD = 12.6; // taux fixe approximatif : les filtres de prix de l'app sont en MAD

// Une recherche Channel3 par catégorie StyleUp.
const CATEGORY_SEARCHES = [
  { category: 'Robes', query: 'women dress', gender: 'female' },
  { category: 'Hauts', query: 'women top blouse', gender: 'female' },
  { category: 'Pantalons', query: 'trousers' },
  { category: 'Jupes', query: 'skirt', gender: 'female' },
  { category: 'Vestes et manteaux', query: 'coat jacket' },
  { category: 'Accessoires', query: 'handbag' },
];

// Catégorie Channel3 (slug) -> catégorie StyleUp, pour la page détail.
const SLUG_TO_CATEGORY = {
  dresses: 'Robes',
  skirts: 'Jupes',
  pants: 'Pantalons',
  trousers: 'Pantalons',
  jeans: 'Pantalons',
  coats: 'Vestes et manteaux',
  jackets: 'Vestes et manteaux',
  'coats-jackets': 'Vestes et manteaux',
  'outerwear-coats-jackets': 'Vestes et manteaux',
  shirts: 'Hauts',
  tops: 'Hauts',
  'shirts-tops': 'Hauts',
};

// Couleurs de l'app (frontend/src/utils/productOptions.js) : on prend la plus proche.
const PALETTE = [
  ['Noir', '#1F1A1B'], ['Blanc', '#FFFFFF'], ['Beige', '#D9C3A5'], ['Marron', '#7A5230'],
  ['Gris', '#9A9A9F'], ['Bleu', '#2F5D9E'], ['Vert', '#3E7A56'], ['Jaune', '#E5B93C'],
  ['Orange', '#E07B39'], ['Rouge', '#C0392B'], ['Rose', '#E8A0B4'], ['Violet', '#7D4E9B'],
];

function hexToRgb(hex) {
  const value = parseInt(String(hex).replace('#', ''), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function nearestColor(hex) {
  if (!hex) return 'Multicolore';
  const [r, g, b] = hexToRgb(hex);
  let best = 'Multicolore';
  let bestDistance = Infinity;
  for (const [name, paletteHex] of PALETTE) {
    const [pr, pg, pb] = hexToRgb(paletteHex);
    const distance = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = name;
    }
  }
  return best;
}

const round2 = (value) => Math.round(value * 100) / 100;

// Produit Channel3 -> annonce StyleUp (même format que les annonces des utilisateurs).
function toStyleUpProduct(item, category) {
  const offer = (item.offers || []).find((o) => o.price && o.price.currency === 'GBP') || (item.offers || [])[0] || {};
  const priceGBP = offer.price ? round2(offer.price.price) : null;
  // Photo choisie : produit sur fond uni (hero), sinon porté (on_model), sinon la photo principale.
  const images = item.images || [];
  const mainImage =
    images.find((image) => image.shot_type === 'hero') ||
    images.find((image) => image.shot_type === 'on_model') ||
    images.find((image) => image.is_main_image) ||
    images[0];
  const shop = offer.domain || 'Boutique UK';
  return {
    id: `${PREFIX}${item.id}`,
    userId: null, // personne ne peut le modifier ni le supprimer
    external: true,
    source: 'Channel3',
    title: item.title,
    description: item.description || '',
    price: priceGBP != null ? Math.round(priceGBP * GBP_TO_MAD) : null,
    priceGBP,
    compareAtGBP: offer.price && offer.price.compare_at_price ? round2(offer.price.compare_at_price) : null,
    category: category || SLUG_TO_CATEGORY[item.category && item.category.slug] || 'Accessoires',
    size: 'Plusieurs tailles',
    color: nearestColor(item.colors && item.colors[0] && item.colors[0].hex),
    condition: 'Neuf avec étiquette',
    brand: (item.brands && item.brands[0] && item.brands[0].name) || '',
    image: mainImage ? mainImage.url : '',
    images: (item.images || []).map((image) => image.url),
    shopUrl: offer.url || null,
    shopDomain: offer.domain || null,
    seller: { id: 'uk-shop', firstName: shop, lastName: '', city: 'Royaume-Uni', memberSince: null },
    createdAt: null,
  };
}

async function callChannel3(apiPath, options = {}) {
  const key = process.env.CHANNEL3_API_KEY;
  if (!key) {
    const error = new Error('Boutique UK non configurée (CHANNEL3_API_KEY manquante dans backend/.env).');
    error.status = 503;
    throw error;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API_URL}${apiPath}`, {
      ...options,
      headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error(
        response.status === 402 ? 'Crédits Channel3 épuisés pour ce mois.' : `Boutique UK indisponible (${response.status}).`,
      );
      error.status = response.status === 404 ? 404 : 502;
      throw error;
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

let cache = { time: 0, products: null };
try {
  cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
} catch {
  // pas encore de cache
}

async function getUkProducts() {
  if (cache.products && Date.now() - cache.time < CACHE_MS) {
    return cache.products;
  }
  const results = await Promise.all(
    CATEGORY_SEARCHES.map(async ({ category, query, gender }) => {
      const data = await callChannel3('/search', {
        method: 'POST',
        body: JSON.stringify({
          query,
          limit: 20,
          filters: gender ? { gender } : {},
          config: { country: 'GB', currency: 'GBP', language: 'en' },
        }),
      });
      return (data.products || []).map((item) => toStyleUpProduct(item, category));
    }),
  );
  // Une même pièce peut sortir dans deux recherches : on garde la première.
  const seen = new Set();
  const products = results.flat().filter((p) => p.price != null && !seen.has(p.id) && seen.add(p.id));
  cache = { time: Date.now(), products };
  fs.writeFile(CACHE_FILE, JSON.stringify(cache), () => {});
  return products;
}

// L'app reçoit l'adresse de la miniature (servie par notre API) au lieu de la photo d'origine.
// `image` vaut '' si l'article n'a aucune photo : l'app affiche alors une image de remplacement.
function withThumbnail(product) {
  const source = product.imageSource || product.image;
  return { ...product, imageSource: undefined, image: source ? `/shop/image/${product.id}` : '' };
}

// URL d'origine de la photo d'un article connu (pour imageProxy.js).
const fetchedOne = new Map(); // articles chargés un par un (hors liste en cache)

function findImageSource(id) {
  const product = (cache.products || []).find((p) => p.id === id) || fetchedOne.get(id);
  return product ? product.imageSource || product.image || null : null;
}

async function getUkProduct(id) {
  const rawId = String(id).startsWith(PREFIX) ? String(id).slice(PREFIX.length) : String(id);
  const cached = (cache.products || []).find((p) => p.id === `${PREFIX}${rawId}`);
  if (cached) return cached;
  // Détail gratuit chez Channel3 (ne consomme pas de crédit).
  const item = await callChannel3(`/products/${encodeURIComponent(rawId)}?country=GB&currency=GBP`);
  const product = toStyleUpProduct(item);
  fetchedOne.set(product.id, product);
  return product;
}

module.exports = { getUkProducts, getUkProduct, toStyleUpProduct, nearestColor, withThumbnail, findImageSource };
