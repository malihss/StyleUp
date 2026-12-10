import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts } from '../theme/theme';

// Photo de profil si disponible, sinon les initiales de l'utilisateur.
// showBadge : petite pastille appareil photo (pour indiquer que l'on peut changer la photo).
export function getInitials(user) {
  const first = user?.firstName?.trim()?.[0] ?? '';
  const last = user?.lastName?.trim()?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
}

export default function Avatar({ user, size = 88, showBadge = false, loading = false }) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };
  const ring = { width: size + 8, height: size + 8, borderRadius: (size + 8) / 2 };
  const badgeSize = Math.max(26, size * 0.32);

  return (
    <View style={[styles.ring, ring]}>
      {user?.avatar ? (
        <Image source={{ uri: user.avatar }} style={dimension} resizeMode="cover" accessibilityLabel="Photo de profil" />
      ) : (
        <View style={[styles.placeholder, dimension]}>
          <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{getInitials(user)}</Text>
        </View>
      )}

      {loading ? (
        <View style={[styles.loading, dimension]}>
          <ActivityIndicator color={colors.white} />
        </View>
      ) : null}

      {showBadge ? (
        <View style={[styles.badge, { width: badgeSize, height: badgeSize, borderRadius: badgeSize / 2 }]}>
          <Ionicons name="camera" size={badgeSize * 0.52} color={colors.white} />
        </View>
      ) : null}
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
  loading: {
    position: 'absolute',
    backgroundColor: 'rgba(42,18,21,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
