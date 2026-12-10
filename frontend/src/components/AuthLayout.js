import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../theme/theme';

// Mise en page commune des écrans Connexion / Inscription :
// en-tête brun avec le titre, puis une carte blanche arrondie qui contient le formulaire.
export default function AuthLayout({ title, subtitle, onBack, children }) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
          {onBack ? (
            <Pressable onPress={onBack} style={[styles.back, { top: insets.top + spacing.md }]} hitSlop={10} accessibilityLabel="Retour">
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </Pressable>
          ) : null}
          <View style={styles.logo}>
            <Ionicons name="shirt-outline" size={26} color={colors.white} />
            <Text style={styles.logoText}>StyleUp</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        <View style={[styles.card, { paddingBottom: insets.bottom + spacing.lg }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.primaryDark,
  },
  scroll: {
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + spacing.md,
  },
  back: {
    position: 'absolute',
    left: spacing.md,
    zIndex: 1,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoText: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '700',
    fontStyle: 'italic',
    marginLeft: spacing.sm,
  },
  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.accentLight,
    fontSize: 14,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  card: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg + 8,
    borderTopRightRadius: radius.lg + 8,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
});
