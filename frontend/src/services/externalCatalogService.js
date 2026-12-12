// API REST externe : vrais articles de mode fournis par DummyJSON (https://dummyjson.com),
// gratuite et sans clé. Ils sont présentés comme une « Boutique UK » partenaire et viennent
// compléter les annonces publiées par les utilisateurs (API json-server).
//
//   GET https://dummyjson.com/products/category/:categorie   -> liste d'une catégorie
//   GET https://dummyjson.com/products/:id                    -> détail d'un article
//
// Chaque article est converti au format des annonces StyleUp (voir productService.js)
// pour être affiché, recherché et filtré exactement comme les autres.

const BASE_URL = 'https://dummyjson.com';
const TIMEOUT_MS = 10000;
const CACHE_MS = 10 * 60 * 1000; // la liste est gardée 10 min en mémoire
export const EXTERNAL_PREFIX = 'uk-';

// Taux de conversion fixes (approximatifs) : DummyJSON donne ses prix en dollars.
const USD_TO_GBP = 0.79;
const USD_TO_MAD = 10;

// Catégories DummyJSON -> catégories StyleUp (utils/productOptions.js).
const CATEGORY_MAP = {
  'womens-dresses': 'Robes',
  tops: 'Hauts',
  'mens-shirts': 'Hauts',
  'womens-shoes': 'Accessoires',
  'mens-shoes': 'Accessoires',
  'womens-bags': 'Accessoires',
  'womens-jewellery': 'Accessoires',
  sunglasses: 'Accessoires',
  // Les montres (womens-watches, mens-watches) sont exclues : produits de luxe hors sujet.
};
const CLOTHING = ['womens-dresses', 'tops', 'mens-shirts'];

// Couleur devinée à partir du titre anglais (DummyJSON ne fournit pas de couleur).
const COLOR_WORDS = [
  ['black', 'Noir'],
  ['white', 'Blanc'],
  ['beige', 'Beige'],
  ['brown', 'Marron'],
  ['grey', 'Gris'],
  ['gray', 'Gris'],
  ['silver', 'Gris'],
  ['blue', 'Bleu'],
  ['navy', 'Bleu'],
  ['green', 'Vert'],
  ['yellow', 'Jaune'],
  ['gold', 'Jaune'],
  ['orange', 'Orange'],
  ['red', 'Rouge'],
  ['pink', 'Rose'],
  ['purple', 'Violet'],
];

export const isExternalId = (id) => String(id).startsWith(EXTERNAL_PREFIX);

function guessColor(title) {
  const lower = title.toLowerCase();
  return COLOR_WORDS.find(([word]) => lower.includes(word))?.[1] ?? 'Multicolore';
}

const round2 = (value) => Math.round(value * 100) / 100;

// Article DummyJSON -> annonce StyleUp.
export function toStyleUpProduct(item) {
  return {
    id: `${EXTERNAL_PREFIX}${item.id}`,
    userId: null, // personne ne peut le modifier ni le supprimer
    external: true,
    source: 'DummyJSON',
    title: item.title,
    description: item.description,
    price: Math.round(item.price * USD_TO_MAD), // MAD, comme les autres annonces (filtres de prix)
    priceGBP: round2(item.price * USD_TO_GBP),
    category: CATEGORY_MAP[item.category] ?? 'Accessoires',
    size: CLOTHING.includes(item.category) ? 'M' : 'Taille unique',
    color: guessColor(item.title),
    condition: 'Neuf avec étiquette',
    brand: item.brand ?? '',
    rating: item.rating ?? null,
    image: item.thumbnail || item.images?.[0] || '',
    images: item.images ?? [],
    seller: { id: 'uk-shop', firstName: 'Boutique', lastName: 'UK', city: 'Londres', memberSince: null },
    createdAt: item.meta?.createdAt ?? null,
  };
}

async function fetchJson(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(response.status === 404 ? "Cet article n'existe plus." : `Boutique UK indisponible (${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof TypeError) {
      throw new Error('Impossible de contacter la boutique UK. Vérifiez votre connexion.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

let cache = { products: null, time: 0 };

export async function getExternalProducts() {
  if (cache.products && Date.now() - cache.time < CACHE_MS) {
    return cache.products;
  }
  const fields = 'select=id,title,description,price,category,brand,rating,thumbnail,images,meta';
  const lists = await Promise.all(
    Object.keys(CATEGORY_MAP).map((category) => fetchJson(`/products/category/${category}?limit=0&${fields}`)),
  );
  const products = lists.flatMap((list) => list.products ?? []).map(toStyleUpProduct);
  cache = { products, time: Date.now() };
  return products;
}

export async function getExternalProduct(id) {
  const item = await fetchJson(`/products/${String(id).slice(EXTERNAL_PREFIX.length)}`);
  return toStyleUpProduct(item);
}
