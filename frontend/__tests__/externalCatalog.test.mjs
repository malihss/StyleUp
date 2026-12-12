// Tests de la conversion des articles DummyJSON (Boutique UK) au format des annonces StyleUp.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isExternalId, toStyleUpProduct } from '../src/services/externalCatalogService.js';

const dress = {
  id: 177,
  title: "Black Women's Gown",
  description: 'An elegant black gown.',
  price: 129.99,
  category: 'womens-dresses',
  brand: 'Dress Me Up',
  rating: 4.5,
  thumbnail: 'https://cdn.dummyjson.com/product-images/womens-dresses/black-women-s-gown/thumbnail.webp',
  images: ['https://cdn.dummyjson.com/1.webp'],
  meta: { createdAt: '2024-05-23T08:56:21.618Z' },
};

describe('toStyleUpProduct', () => {
  const product = toStyleUpProduct(dress);

  it('préfixe l’identifiant et marque l’article comme externe', () => {
    assert.equal(product.id, 'uk-177');
    assert.equal(product.external, true);
    assert.equal(product.userId, null);
    assert.equal(isExternalId(product.id), true);
    assert.equal(isExternalId(12), false);
  });

  it('convertit le prix en MAD et en livres', () => {
    assert.equal(product.price, 1300);
    assert.equal(product.priceGBP, 102.69);
  });

  it('associe la catégorie, la taille et la couleur', () => {
    assert.equal(product.category, 'Robes');
    assert.equal(product.size, 'M');
    assert.equal(product.color, 'Noir');
    assert.equal(product.image, dress.thumbnail);
  });

  it('les accessoires sont en taille unique et la couleur inconnue devient Multicolore', () => {
    const bag = toStyleUpProduct({ ...dress, id: 1, title: 'Leather Tote', category: 'womens-bags' });
    assert.equal(bag.category, 'Accessoires');
    assert.equal(bag.size, 'Taille unique');
    assert.equal(bag.color, 'Multicolore');
  });
});
