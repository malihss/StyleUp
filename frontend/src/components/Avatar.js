import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme/theme';

// Photo de profil si disponible, sinon les initiales de l'utilisateur.
export function getInitials(user) {
  const first = user?.firstName?.trim()?.[0] ?? '';
  const last = user?.lastName?.trim()?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
}

export default function Avatar({ user, size = 88 }) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };
  const ring = { width: size + 8, height: size + 8, borderRadius: (size + 8) / 2 };

  return (
    <View style={[styles.ring, ring]}>
      {user?.avatar ? (
        <Image source={{ uri: user.avatar }} style={dimension} accessibilityLabel="Photo de profil" />
      ) : (
        <View style={[styles.placeholder, dimension]}>
          <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{getInitials(user)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.title,
    color: colors.white,
  },
});
