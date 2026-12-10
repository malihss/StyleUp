import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, spacing } from '../theme/theme';

// Bandeau d'erreur général (erreur API, identifiants incorrects, problème réseau...).
export default function FormError({ message }) {
  if (!message) return null;
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={20} color={colors.error} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  text: {
    flex: 1,
    fontFamily: fonts.medium,
    color: colors.error,
    marginLeft: spacing.sm,
    fontSize: 13,
  },
});
