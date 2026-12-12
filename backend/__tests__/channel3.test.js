// Tests de la conversion des articles Channel3 (Boutique UK) au format des annonces StyleUp.
// Lancement : npm test (dans backend/)
const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { nearestColor, toStyleUpProduct } = require('../channel3');

const item = {
  id: 'abc123',
  title: 'Maddie Picot Trim Midi Dress',
  description: 'A midi dress.',
  brands: [{ id: 'PagM', name: 'Boden' }],
  images: [
    { url: 'https://cdn.example/1.jpg', is_main_image: false },
    { url: 'https://cdn.example/main.jpg', is_main_image: true },
  ],
  category: { slug: 'dresses', title: 'Dresses' },
  colors: [{ hex: '#1d1d1d', percentage: 1 }],
  offers: [
    {
      url: 'https://buy.example/1',
      domain: 'boden.com',
      price: { price: 44.5, compare_at_price: 89, currency: 'GBP' },
    },
  ],
};

describe('toStyleUpProduct (Channel3)', () => {
  const product = toStyleUpProduct(item, 'Robes');

  it('préfixe l’identifiant et bloque la modification', () => {
    assert.equal(product.id, 'uk-abc123');
    assert.equal(product.external, true);
    assert.equal(product.userId, null);
  });

  it('garde le prix en livres et le convertit en MAD', () => {
    assert.equal(product.priceGBP, 44.5);
    assert.equal(product.compareAtGBP, 89);
    assert.equal(product.price, 561);
  });

  it('reprend marque, image principale, boutique et lien', () => {
    assert.equal(product.brand, 'Boden');
    assert.equal(product.image, 'https://cdn.example/main.jpg');
    assert.equal(product.shopDomain, 'boden.com');
    assert.equal(product.shopUrl, 'https://buy.example/1');
    assert.equal(product.seller.firstName, 'boden.com');
  });

  it('déduit la catégorie du slug quand elle n’est pas fournie', () => {
    assert.equal(toStyleUpProduct({ ...item, category: { slug: 'skirts' } }).category, 'Jupes');
  });
});

describe('nearestColor', () => {
  it('associe un code couleur à la couleur la plus proche de l’app', () => {
    assert.equal(nearestColor('#1d1d1d'), 'Noir');
    assert.equal(nearestColor('#fefefe'), 'Blanc');
    assert.equal(nearestColor('#c03030'), 'Rouge');
    assert.equal(nearestColor(null), 'Multicolore');
  });
});

describe('photos de la Boutique UK', () => {
  const { withThumbnail } = require('../channel3');

  it('préfère la photo du produit sur fond uni (hero)', () => {
    const product = toStyleUpProduct({
      ...item,
      images: [
        { url: 'https://cdn.example/lifestyle.jpg', is_main_image: true, shot_type: 'lifestyle' },
        { url: 'https://cdn.example/hero.jpg', is_main_image: false, shot_type: 'hero' },
      ],
    });
    assert.equal(product.image, 'https://cdn.example/hero.jpg');
  });

  it('remplace la photo par l’adresse de la miniature, ou vide si aucune photo', () => {
    assert.equal(withThumbnail({ id: 'uk-1', image: 'https://cdn.example/a.jpg' }).image, '/shop/image/uk-1');
    assert.equal(withThumbnail({ id: 'uk-2', image: '' }).image, '');
  });
});
