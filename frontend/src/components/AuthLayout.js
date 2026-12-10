import { ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, spacing } from '../theme/theme';
import BrandLogo from './BrandLogo';

// Mise en page commune des écrans Connexion / Inscription (comme la maquette) :
// en-tête photo avec voile bordeaux + logo, puis une carte blanche arrondie qui contient le formulaire.
export default function AuthLayout({ title, subtitle, onBack, children }) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground source={require('../../assets/images/auth-header.jpg')} resizeMode="cover">
          <LinearGradient
            colors={['rgba(78,15,26,0.80)', 'rgba(123,30,44,0.88)', 'rgba(78,15,26,0.97)']}
            style={[styles.header, { paddingTop: insets.top + spacing.md }]}
          >
            {onBack ? (
              <Pressable
                onPress={onBack}
                style={[styles.back, { top: insets.top + spacing.sm }]}
                hitSlop={10}
                accessibilityLabel="Retour"
              >
                <Ionicons name="chevron-back" size={22} color={colors.white} />
              </Pressable>
            ) : null}
            <BrandLogo />
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </LinearGradient>
        </ImageBackground>

        <View style={[styles.card, { paddingBottom: insets.bottom + spacing.lg }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    backgroundColor: colors.primaryDark,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + spacing.lg,
  },
  back: {
    position: 'absolute',
    left: spacing.md,
    zIndex: 1,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.title,
    color: colors.white,
    fontSize: 28,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  subtitle: {
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.xs + 2,
    textAlign: 'center',
    maxWidth: 300,
  },
  card: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg + 4,
    borderTopRightRadius: radius.lg + 4,
    marginTop: -radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
});
