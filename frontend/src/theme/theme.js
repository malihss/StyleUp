// Palette et styles communs de StyleUp : tons bordeaux / mauve (inspirés de la maquette).
// Tous les écrans doivent utiliser ces valeurs pour garder une interface cohérente.

export const colors = {
  primary: '#7B1E2C', // bordeaux principal (boutons, barre d'onglets)
  primaryDark: '#4E0F1A', // bordeaux foncé (en-têtes, dégradés)
  primaryLight: '#A3404E',
  accent: '#A88F8F', // mauve / vieux rose (cadre de la maquette)
  accentLight: '#F3EAEA',
  background: '#FBF7F6',
  surface: '#FFFFFF',
  input: '#F6EFEF',
  text: '#2A1215',
  textMuted: '#8A7577',
  border: '#EADFDF',
  white: '#FFFFFF',
  error: '#C0392B',
  errorLight: '#FDECEA',
  success: '#2E7D4F',
};

// Polices chargées dans App.js (expo-font).
// Avec une police personnalisée, on utilise fontFamily au lieu de fontWeight.
export const fonts = {
  title: 'PlayfairDisplay_700Bold', // titres élégants (serif)
  titleMedium: 'PlayfairDisplay_600SemiBold',
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 28,
  pill: 999,
};

export const shadow = {
  shadowColor: '#4E0F1A',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 16,
  elevation: 3,
};

export const buttonShadow = {
  shadowColor: '#7B1E2C',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.3,
  shadowRadius: 14,
  elevation: 6,
};
