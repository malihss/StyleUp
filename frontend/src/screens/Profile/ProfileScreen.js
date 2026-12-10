import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import AppButton from '../../components/AppButton';
import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, shadow, spacing } from '../../theme/theme';

function formatMemberSince(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, !value && styles.infoEmpty]}>{value || 'Non renseigné'}</Text>
      </View>
    </View>
  );
}

function MenuItem({ icon, label, onPress }) {
  return (
    <Pressable style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

function PreferenceRow({ icon, label, value, onChange }) {
  return (
    <View style={styles.menuItem}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.accent, false: colors.border }}
        thumbColor={value ? colors.primary : colors.white}
        activeThumbColor={colors.primary}
      />
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, signOut, preferences, updatePreferences } = useAuth();
  const insets = useSafeAreaInsets();
  const memberSince = formatMemberSince(user?.createdAt);

  const confirmLogout = () => {
    // Alert avec plusieurs boutons n'existe pas sur le web : on utilise window.confirm.
    if (Platform.OS === 'web') {
      if (window.confirm('Voulez-vous vraiment vous déconnecter ?')) signOut();
      return;
    }
    Alert.alert('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: signOut },
    ]);
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
        <Text style={styles.headerTitle}>Mon profil</Text>
        <Avatar user={user} size={96} />
        <Text style={styles.name}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.email}>{user.email}</Text>
        {memberSince ? <Text style={styles.memberSince}>Membre depuis {memberSince}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Informations</Text>
        <InfoRow icon="call-outline" label="Téléphone" value={user.phone} />
        <InfoRow icon="location-outline" label="Adresse" value={user.address} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Mon compte</Text>
        <MenuItem icon="create-outline" label="Modifier le profil" onPress={() => navigation.navigate('EditProfile')} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Préférences</Text>
        <PreferenceRow
          icon="notifications-outline"
          label="Notifications"
          value={preferences.notifications}
          onChange={(value) => updatePreferences({ notifications: value })}
        />
        <PreferenceRow
          icon="mail-unread-outline"
          label="Se souvenir de mon email"
          value={preferences.rememberEmail}
          onChange={(value) => updatePreferences({ rememberEmail: value })}
        />
      </View>

      <AppButton title="Se déconnecter" icon="log-out-outline" variant="outline" onPress={confirmLogout} style={styles.logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  header: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg + 8,
    borderBottomRightRadius: radius.lg + 8,
    marginBottom: spacing.md,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  name: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '700',
    marginTop: spacing.sm + 4,
  },
  email: {
    color: colors.accentLight,
    fontSize: 14,
    marginTop: 2,
  },
  memberSince: {
    color: colors.white,
    fontSize: 12,
    marginTop: spacing.sm,
    opacity: 0.85,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...shadow,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginVertical: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  infoText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  infoValue: {
    fontSize: 15,
    color: colors.text,
  },
  infoEmpty: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 4,
  },
  menuLabel: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  pressed: {
    opacity: 0.6,
  },
  logout: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
});
