// Tests unitaires du catalogue (étudiant 2) : validation du formulaire, recherche/filtres, formats.
// Lancement : npm test
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatPrice } from '../src/utils/format.js';
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterProducts,
  hasActiveFilters,
  parsePrice,
  sortByNewest,
  validatePriceRange,
} from '../src/utils/productFilters.js';
import { hasErrors } from '../src/utils/validation.js';
import { validateProduct } from '../src/utils/productValidation.js';

const products = [
  { id: 1, title: "Robe d'été fleurie", price: 180, category: 'Robes', size: 'M', color: 'Rose', createdAt: '2026-12-09T18:00:00Z' },
  { id: 2, title: 'Jean droit', price: 150, category: 'Pantalons', size: 'S', color: 'Bleu', createdAt: '2026-12-09T10:00:00Z' },
  { id: 3, title: 'Pull en maille', price: 120, category: 'Hauts', size: 'M', color: 'Beige', createdAt: '2026-12-08T10:00:00Z' },
  { id: 4, title: 'Veste en cuir', price: 350, category: 'Vestes et manteaux', size: 'M', color: 'Noir', createdAt: '2026-12-08T09:00:00Z' },
];
const ids = (list) => list.map((p) => p.id);
const withFilters = (changes) => ({ ...DEFAULT_FILTERS, ...changes });

const validForm = {
  title: 'Robe rouge',
  description: 'Robe longue portée une fois.',
  price: '150',
  category: 'Robes',
  size: 'M',
  color: 'Rouge',
  condition: 'Bon état',
  image: 'data:image/jpeg;base64,AAAA',
};

describe('validateProduct', () => {
  it('accepte un formulaire complet', () => {
    assert.deepEqual(validateProduct(validForm), {});
  });
  it('signale tous les champs obligatoires vides', () => {
    const errors = validateProduct({ title: '', description: '', price: '', category: '', size: '', color: '', condition: '', image: '' });
    assert.deepEqual(Object.keys(errors).sort(), ['category', 'color', 'condition', 'description', 'image', 'price', 'size', 'title']);
  });
  it('refuse un prix nul, négatif, non numérique ou trop élevé', () => {
    for (const price of ['0', '-5', 'abc', '1000000']) {
      assert.ok(validateProduct({ ...validForm, price }).price, `prix « ${price} » devrait être refusé`);
    }
  });
  it('accepte un prix avec virgule ou espaces', () => {
    assert.equal(validateProduct({ ...validForm, price: '1 250,50' }).price, undefined);
  });
  it('refuse un titre ou une description trop courts', () => {
    const errors = validateProduct({ ...validForm, title: 'ab', description: 'court' });
    assert.ok(errors.title && errors.description);
  });
  it('refuse une valeur hors des listes proposées', () => {
    const errors = validateProduct({ ...validForm, category: 'Voitures', size: '99', color: 'Transparent', condition: 'Cassé' });
    assert.ok(errors.category && errors.size && errors.color && errors.condition);
    assert.equal(hasErrors(errors), true);
  });
  it('exige une photo', () => {
    assert.ok(validateProduct({ ...validForm, image: '' }).image);
  });
});

describe('filterProducts', () => {
  it('sans filtre, renvoie tout', () => {
    assert.deepEqual(ids(filterProducts(products, DEFAULT_FILTERS)), [1, 2, 3, 4]);
  });
  it('recherche par nom, sans tenir compte de la casse ni des accents', () => {
    assert.deepEqual(ids(filterProducts(products, withFilters({ query: 'ETE' }))), [1]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ query: 'pull' }))), [3]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ query: 'zzz' }))), []);
  });
  it('filtre par catégorie, taille et couleur', () => {
    assert.deepEqual(ids(filterProducts(products, withFilters({ category: 'Robes' }))), [1]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ size: 'M' }))), [1, 3, 4]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ color: 'Noir' }))), [4]);
  });
  it('filtre par prix (bornes incluses)', () => {
    assert.deepEqual(ids(filterProducts(products, withFilters({ minPrice: '150' }))), [1, 2, 4]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ maxPrice: '150' }))), [2, 3]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ minPrice: '120', maxPrice: '180' }))), [1, 2, 3]);
  });
  it('combine plusieurs filtres', () => {
    assert.deepEqual(ids(filterProducts(products, withFilters({ size: 'M', maxPrice: '200' }))), [1, 3]);
    assert.deepEqual(ids(filterProducts(products, withFilters({ size: 'M', color: 'Bleu' }))), []);
  });
  it('compte les filtres actifs et détecte la réinitialisation', () => {
    assert.equal(countActiveFilters(DEFAULT_FILTERS), 0);
    assert.equal(countActiveFilters(withFilters({ category: 'Robes', minPrice: '10', maxPrice: '50' })), 2);
    assert.equal(hasActiveFilters(withFilters({ query: 'jean' })), true);
    assert.equal(hasActiveFilters(DEFAULT_FILTERS), false);
  });
});

describe('prix et tri', () => {
  it('parsePrice', () => {
    assert.equal(parsePrice('1 200,5'), 1200.5);
    assert.equal(parsePrice(''), null);
    assert.equal(parsePrice('abc'), null);
  });
  it('validatePriceRange', () => {
    assert.equal(validatePriceRange({ minPrice: '10', maxPrice: '50' }), '');
    assert.ok(validatePriceRange({ minPrice: '100', maxPrice: '50' }));
    assert.ok(validatePriceRange({ minPrice: 'x', maxPrice: '' }));
    assert.ok(validatePriceRange({ minPrice: '-1', maxPrice: '' }));
  });
  it('formatPrice affiche des MAD', () => {
    assert.equal(formatPrice(150), '150 MAD');
    assert.equal(formatPrice(1250), '1 250 MAD');
    assert.equal(formatPrice(99.5), '99,5 MAD');
    assert.equal(formatPrice(undefined), '— MAD');
  });
  it('sortByNewest place les annonces récentes en premier', () => {
    assert.deepEqual(ids(sortByNewest([products[3], products[2], products[1], products[0]])), [1, 2, 3, 4]);
  });
});
