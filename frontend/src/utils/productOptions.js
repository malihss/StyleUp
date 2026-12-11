// Listes de choix communes au catalogue : formulaire de publication, filtres et cartes produits.
// Si une liste change, tous les écrans sont mis à jour automatiquement.

// icon = nom d'icône Ionicons (affichée dans les catégories de l'accueil).
export const CATEGORIES = [
  { key: 'Robes', icon: 'woman-outline' },
  { key: 'Hauts', icon: 'shirt-outline' },
  { key: 'Pantalons', icon: 'resize-outline' },
  { key: 'Jupes', icon: 'flower-outline' },
  { key: 'Vestes et manteaux', icon: 'snow-outline' },
  { key: 'Accessoires', icon: 'bag-handle-outline' },
];
export const CATEGORY_NAMES = CATEGORIES.map((category) => category.key);

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Taille unique'];

// hex = couleur de la pastille affichée à côté du nom.
export const COLORS = [
  { key: 'Noir', hex: '#1F1A1B' },
  { key: 'Blanc', hex: '#FFFFFF' },
  { key: 'Beige', hex: '#D9C3A5' },
  { key: 'Marron', hex: '#7A5230' },
  { key: 'Gris', hex: '#9A9A9F' },
  { key: 'Bleu', hex: '#2F5D9E' },
  { key: 'Vert', hex: '#3E7A56' },
  { key: 'Jaune', hex: '#E5B93C' },
  { key: 'Orange', hex: '#E07B39' },
  { key: 'Rouge', hex: '#C0392B' },
  { key: 'Rose', hex: '#E8A0B4' },
  { key: 'Violet', hex: '#7D4E9B' },
  { key: 'Multicolore', hex: '#B565A7' },
];
export const COLOR_NAMES = COLORS.map((color) => color.key);

export const CONDITIONS = ['Neuf avec étiquette', 'Neuf sans étiquette', 'Très bon état', 'Bon état', 'Satisfaisant'];

export const colorHex = (name) => COLORS.find((color) => color.key === name)?.hex ?? '#CCCCCC';
