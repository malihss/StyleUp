import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { buttonShadow, colors, fonts, radius, spacing } from '../theme/theme';

// Bouton réutilisable.
// variant : 'primary' (bordeaux plein), 'outline' (bordure), 'light' (blanc), 'glass' (mauve translucide).
const TEXT_COLORS = {
  primary: colors.white,
  outline: colors.primary,
  light: colors.primary,
  glass: colors.white,
};

export default function AppButton({ title, onPress, variant = 'primary', icon, loading = false, disabled = false, style }) {
  const isDisabled = disabled || loading;
  const textColor = TEXT_COLORS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={20} color={textColor} style={styles.icon} /> : null}
          <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: {
    backgroundColor: colors.primary,
    ...buttonShadow,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  light: {
    backgroundColor: colors.white,
  },
  glass: {
    backgroundColor: 'rgba(168,143,143,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    letterSpacing: 0.4,
  },
});
