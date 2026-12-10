import { useEffect, useRef, useState } from 'react';
import { FlatList, ImageBackground, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppButton from '../../components/AppButton';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { colors, fonts, spacing } from '../../theme/theme';

// Écran d'accueil affiché uniquement au premier lancement
// (l'information "déjà vu" est enregistrée dans AsyncStorage).

const SLIDES = [
  {
    key: '1',
    title: 'BIENVENUE SUR\nSTYLEUP',
    text: '« Découvrez l’art de l’élégance avec StyleUp, votre destination mode pour des vêtements et accessoires tendance. »',
  },
  {
    key: '2',
    title: 'VENDEZ &\nACHETEZ',
    text: 'Publiez vos vêtements en quelques secondes et trouvez des pièces uniques près de chez vous.',
  },
  {
    key: '3',
    title: 'COMPOSEZ VOS\nTENUES',
    text: 'Enregistrez vos coups de cœur et créez des tenues complètes pour chaque occasion.',
  },
];

const AUTO_SCROLL_MS = 4500;

export default function WelcomeScreen() {
  const { completeOnboarding } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);

  // Défilement automatique des messages.
  useEffect(() => {
    const timer = setInterval(() => {
      const next = (index + 1) % SLIDES.length;
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
      setIndex(next);
    }, AUTO_SCROLL_MS);
    return () => clearInterval(timer);
  }, [index, width]);

  const onScrollEnd = (event) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  // En passant onboardingDone à true, le navigateur affiche automatiquement l'écran Connexion.
  const start = () => completeOnboarding();

  return (
    <ImageBackground source={require('../../../assets/images/welcome.jpg')} style={styles.background} resizeMode="cover">
      <StatusBar style="light" />
      <LinearGradient
        colors={['rgba(78,15,26,0.55)', 'rgba(123,30,44,0.30)', 'rgba(78,15,26,0.80)', 'rgba(50,8,15,0.98)']}
        locations={[0, 0.3, 0.6, 1]}
        style={[styles.overlay, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl }]}
      >
        <BrandLogo />

        <View>
          <FlatList
            ref={listRef}
            data={SLIDES}
            keyExtractor={(item) => item.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScrollEnd}
            style={styles.slides}
            renderItem={({ item }) => (
              <View style={[styles.slide, { width }]}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.text}>{item.text}</Text>
              </View>
            )}
          />

          <View style={styles.dots}>
            {SLIDES.map((slide, i) => (
              <View key={slide.key} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>

          <View style={styles.actions}>
            <AppButton title="Commencer" variant="glass" onPress={start} style={styles.button} />
            <Pressable onPress={start} hitSlop={8}>
              <Text style={styles.link}>
                Déjà un compte ? <Text style={styles.linkBold}>Se connecter</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: colors.primaryDark,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  slides: {
    flexGrow: 0,
  },
  slide: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.title,
    color: colors.white,
    fontSize: 34,
    lineHeight: 42,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  text: {
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.white,
  },
  actions: {
    alignItems: 'center',
  },
  button: {
    width: '68%',
    marginBottom: spacing.md,
  },
  link: {
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  linkBold: {
    fontFamily: fonts.semibold,
    color: colors.white,
    textDecorationLine: 'underline',
  },
});
