import { useEffect, useRef, useState } from 'react';
import { FlatList, ImageBackground, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing } from '../../theme/theme';

// Écran d'accueil affiché uniquement au premier lancement
// (l'information "déjà vu" est enregistrée dans AsyncStorage).

const SLIDES = [
  {
    key: '1',
    title: 'BIENVENUE SUR\nSTYLEUP',
    text: '« Découvrez l’art de l’élégance : la mode qui vous ressemble, à portée de main. »',
  },
  {
    key: '2',
    title: 'VENDEZ &\nACHETEZ',
    text: 'Publiez vos vêtements en quelques secondes et trouvez des pièces uniques près de chez vous.',
  },
  {
    key: '3',
    title: 'COMPOSEZ VOS\nTENUES',
    text: 'Enregistrez vos favoris et créez des tenues complètes pour chaque occasion.',
  },
];

const AUTO_SCROLL_MS = 4000;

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
      <LinearGradient
        colors={['rgba(74,44,40,0.15)', 'rgba(74,44,40,0.75)', 'rgba(43,29,27,0.95)']}
        locations={[0, 0.5, 1]}
        style={[styles.overlay, { paddingBottom: insets.bottom + spacing.xl }]}
      >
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

        <AppButton title="Commencer" variant="light" onPress={start} style={styles.button} />
        <Pressable onPress={start} hitSlop={8}>
          <Text style={styles.link}>
            Déjà un compte ? <Text style={styles.linkBold}>Se connecter</Text>
          </Text>
        </Pressable>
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
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  slides: {
    flexGrow: 0,
  },
  slide: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  text: {
    color: colors.accentLight,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    marginVertical: spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
    marginHorizontal: 4,
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.white,
  },
  button: {
    width: '70%',
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  link: {
    color: colors.accentLight,
    fontSize: 14,
  },
  linkBold: {
    color: colors.white,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
