// Recherche et filtres du catalogue (fonctions pures, testées dans __tests__/products.test.mjs).
// Les filtres sont stockés sous forme de texte, comme les champs du formulaire.

export const DEFAULT_FILTERS = {
  query: '',
  category: '',
  size: '',
  color: '',
  minPrice: '',
  maxPrice: '',
};

// "Robe  Été" -> "robe ete" : recherche insensible à la casse et aux accents.
export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// "1 200,50" -> 1200.5 ; texte vide ou invalide -> null.
export function parsePrice(text) {
  const cleaned = String(text ?? '').replace(/\s/g, '').replace(',', '.');
  if (cleaned === '') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function filterProducts(products, filters = DEFAULT_FILTERS) {
  const query = normalizeText(filters.query);
  const min = parsePrice(filters.minPrice);
  const max = parsePrice(filters.maxPrice);

  return products.filter((product) => {
    if (query && !normalizeText(product.title).includes(query)) return false;
    if (filters.category && product.category !== filters.category) return false;
    if (filters.size && product.size !== filters.size) return false;
    if (filters.color && product.color !== filters.color) return false;
    const price = Number(product.price);
    if (min !== null && price < min) return false;
    if (max !== null && price > max) return false;
    return true;
  });
}

// Nombre de filtres du panneau (la recherche texte a sa propre barre, elle n'est pas comptée).
export function countActiveFilters(filters) {
  return ['category', 'size', 'color'].filter((key) => filters[key]).length + (filters.minPrice || filters.maxPrice ? 1 : 0);
}

export const hasActiveFilters = (filters) => Boolean(filters.query.trim()) || countActiveFilters(filters) > 0;

// Erreur de saisie du filtre de prix, ou '' si tout va bien.
export function validatePriceRange({ minPrice, maxPrice }) {
  const min = parsePrice(minPrice);
  const max = parsePrice(maxPrice);
  if ((minPrice.trim() && min === null) || (maxPrice.trim() && max === null)) return 'Entrez des montants valides.';
  if ((min !== null && min < 0) || (max !== null && max < 0)) return 'Les prix ne peuvent pas être négatifs.';
  if (min !== null && max !== null && min > max) return 'Le prix minimum dépasse le prix maximum.';
  return '';
}

// Annonces les plus récentes d'abord.
export const sortByNewest = (products) =>
  [...products].sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')) || b.id - a.id);
