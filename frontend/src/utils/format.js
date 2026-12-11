// Petites fonctions d'affichage partagées par les écrans du catalogue.

// 1250 -> "1 250 MAD" (séparateur de milliers écrit à la main : fiable sur tous les appareils).
export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '— MAD';
  const [integer, decimals] = String(Math.round(amount * 100) / 100).split('.');
  const spaced = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${decimals ? `${spaced},${decimals}` : spaced} MAD`;
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatMonthYear(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}
