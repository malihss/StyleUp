import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { colors, fonts, spacing } from '../../theme/theme';

// Écran temporaire : permet de tester la navigation en attendant les modules
// des autres étudiants. À remplacer dans navigation/MainTabs.js par le vrai écran.
export default function PlaceholderScreen({ route }) {
  const { user } = useAuth();
  const { icon = 'construct-outline', title, owner } = route.params ?? {};

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={56} color={colors.accent} />
      <Text style={styles.title}>{title ?? route.name}</Text>
      {route.name === 'Home' && user ? <Text style={styles.text}>Bonjour {user.firstName} 👋</Text> : null}
      {owner ? <Text style={styles.text}>Module en cours de développement ({owner}).</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 24,
    color: colors.text,
    marginTop: spacing.md,
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
