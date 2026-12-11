import { parsePrice } from './productFilters.js';
import { CATEGORY_NAMES, COLOR_NAMES, CONDITIONS, SIZES } from './productOptions.js';

// Validation du formulaire de publication / modification d'une annonce.
// Renvoie { champ: "message" } ; objet vide = formulaire valide (même principe que validation.js).

export const TITLE_MIN = 3;
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 1000;
export const PRICE_MAX = 100000;

export function validateProduct({ title, description, price, category, size, color, condition, image }) {
  const errors = {};

  const trimmedTitle = (title ?? '').trim();
  if (!trimmedTitle) errors.title = 'Le titre est obligatoire.';
  else if (trimmedTitle.length < TITLE_MIN) errors.title = `Au moins ${TITLE_MIN} caractères.`;
  else if (trimmedTitle.length > TITLE_MAX) errors.title = `${TITLE_MAX} caractères maximum.`;

  const trimmedDescription = (description ?? '').trim();
  if (!trimmedDescription) errors.description = 'La description est obligatoire.';
  else if (trimmedDescription.length < DESCRIPTION_MIN) errors.description = `Au moins ${DESCRIPTION_MIN} caractères.`;
  else if (trimmedDescription.length > DESCRIPTION_MAX) errors.description = `${DESCRIPTION_MAX} caractères maximum.`;

  const amount = parsePrice(price);
  if (!String(price ?? '').trim()) errors.price = 'Le prix est obligatoire.';
  else if (amount === null) errors.price = 'Entrez un montant valide (ex : 150).';
  else if (amount <= 0) errors.price = 'Le prix doit être supérieur à 0.';
  else if (amount > PRICE_MAX) errors.price = `Le prix ne peut pas dépasser ${PRICE_MAX} MAD.`;

  if (!category) errors.category = 'Choisissez une catégorie.';
  else if (!CATEGORY_NAMES.includes(category)) errors.category = 'Catégorie invalide.';

  if (!size) errors.size = 'Choisissez une taille.';
  else if (!SIZES.includes(size)) errors.size = 'Taille invalide.';

  if (!color) errors.color = 'Choisissez une couleur.';
  else if (!COLOR_NAMES.includes(color)) errors.color = 'Couleur invalide.';

  if (!condition) errors.condition = "Précisez l'état du vêtement.";
  else if (!CONDITIONS.includes(condition)) errors.condition = 'État invalide.';

  if (!image) errors.image = 'Ajoutez une photo du vêtement.';

  return errors;
}
