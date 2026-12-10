// Palette et styles communs de StyleUp (inspirés de la maquette : tons brun / mauve).
// Tous les écrans doivent utiliser ces valeurs pour garder une interface cohérente.

export const colors = {
  primary: '#6B4440', // brun principal (boutons, barre de navigation)
  primaryDark: '#4A2C28', // brun foncé (en-têtes)
  accent: '#A88B87', // mauve / vieux rose
  accentLight: '#EFE6E4',
  background: '#F8F4F3',
  surface: '#FFFFFF',
  text: '#2B1D1B',
  textMuted: '#8C7B79',
  border: '#E6DCDA',
  white: '#FFFFFF',
  error: '#C0392B',
  errorLight: '#FDECEA',
  success: '#2E7D4F',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 24,
  pill: 999,
};

export const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 4,
};
