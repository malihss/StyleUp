import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/theme';

// Photo de profil si disponible, sinon les initiales de l'utilisateur.
export function getInitials(user) {
  const first = user?.firstName?.trim()?.[0] ?? '';
  const last = user?.lastName?.trim()?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
}

export default function Avatar({ user, size = 88 }) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (user?.avatar) {
    return <Image source={{ uri: user.avatar }} style={[styles.base, dimension]} accessibilityLabel="Photo de profil" />;
  }

  return (
    <View style={[styles.base, styles.placeholder, dimension]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{getInitials(user)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 3,
    borderColor: colors.white,
  },
  placeholder: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.white,
    fontWeight: '700',
  },
});
