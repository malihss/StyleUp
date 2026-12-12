# API externe : Boutique UK (DummyJSON)

En plus des annonces publiées par les utilisateurs (API json-server), le catalogue affiche de vrais
articles de mode fournis par l'API REST publique **DummyJSON** (https://dummyjson.com), gratuite et sans clé.

| Méthode | Route | Utilisation |
|---|---|---|
| GET | `https://dummyjson.com/products/category/:categorie` | liste des articles (robes, hauts, chemises, chaussures, sacs, bijoux, lunettes) |
| GET | `https://dummyjson.com/products/:id` | détail d'un article |

- Code : `frontend/src/services/externalCatalogService.js`, fusion dans `getProducts()` / `getProduct()` (`productService.js`).
- Chaque article est converti au format des annonces StyleUp : identifiant `uk-<id>`, catégorie StyleUp, taille
  (« M » pour les vêtements, « Taille unique » pour les accessoires), couleur devinée depuis le titre, prix en MAD
  pour les filtres et prix d'origine en livres (£) affiché avec le badge « Boutique UK ».
- Ces articles ne sont modifiables par personne (`userId: null`).
- Si DummyJSON ne répond pas, les annonces des utilisateurs restent affichées.
- La liste est gardée 10 minutes en mémoire pour limiter les appels.
- Tests : `frontend/__tests__/externalCatalog.test.mjs`.
