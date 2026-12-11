import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { colors, fonts, radius, shadow, spacing } from '../../theme/theme';

function formatMemberSince(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

function IconBubble({ name, danger = false }) {
  return (
    <View style={[styles.bubble, danger && styles.bubbleDanger]}>
      <Ionicons name={name} size={18} color={danger ? colors.error : colors.primary} />
    </View>
  );
}

function InfoRow({ icon, label, value, last }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <IconBubble name={icon} />
      <View style={styles.rowText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, !value && styles.infoEmpty]}>{value || 'Non renseigné'}</Text>
      </View>
    </View>
  );
}

function MenuItem({ icon, label, onPress, danger = false, last }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <IconBubble name={icon} danger={danger} />
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      {!danger ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

function PreferenceRow({ icon, label, value, onChange, last }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <IconBubble name={icon} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primaryLight, false: colors.border }}
        thumbColor={colors.white}
        activeThumbColor={colors.white}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, signOut, preferences, updatePreferences } = useAuth();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {isFocused ? <StatusBar style="light" /> : null}

      <LinearGradient
        colors={[colors.primaryDark, colors.primary]}
        style={[styles.header, { paddingTop: insets.top + spacing.md }]}
      >
        <Text style={styles.headerTitle}>Mon profil</Text>
        <Pressable
          onPress={() => navigation.navigate('EditProfile')}
          accessibilityRole="button"
          accessibilityLabel="Modifier la photo de profil"
        >
          <Avatar user={user} size={92} showBadge />
        </Pressable>
        <Text style={styles.name}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.email}>{user.email}</Text>
        {memberSince ? (
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={12} color={colors.white} />
            <Text style={styles.badgeText}>Membre depuis {memberSince}</Text>
          </View>
        ) : null}
      </LinearGradient>

      <View style={styles.body}>
        <Text style={styles.sectionTitle}>Informations</Text>
        <View style={styles.card}>
          <InfoRow icon="call-outline" label="Téléphone" value={user.phone} />
          <InfoRow icon="location-outline" label="Adresse" value={user.address} last />
        </View>

        <Text style={styles.sectionTitle}>Mon compte</Text>
        <View style={styles.card}>
          <MenuItem icon="create-outline" label="Modifier le profil" onPress={() => navigation.navigate('EditProfile')} />
          <MenuItem icon="pricetags-outline" label="Mes annonces" onPress={() => navigation.navigate('MyListings')} last />
        </View>

        <Text style={styles.sectionTitle}>Préférences</Text>
        <View style={styles.card}>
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
            last
          />
        </View>

        <View style={[styles.card, styles.logoutCard]}>
          <MenuItem icon="log-out-outline" label="Se déconnecter" onPress={confirmLogout} danger last />
        </View>
      </View>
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
    alignItems: 'center',
    paddingBottom: spacing.xl + spacing.md,
    borderBottomLeftRadius: radius.lg + 8,
    borderBottomRightRadius: radius.lg + 8,
  },
  headerTitle: {
    fontFamily: fonts.titleMedium,
    color: colors.white,
    fontSize: 18,
    marginBottom: spacing.lg,
  },
  name: {
    fontFamily: fonts.title,
    color: colors.white,
    fontSize: 24,
    marginTop: spacing.md,
  },
  email: {
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    marginTop: spacing.sm + 4,
  },
  badgeText: {
    fontFamily: fonts.medium,
    color: colors.white,
    fontSize: 11,
    marginLeft: 6,
  },
  body: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.titleMedium,
    fontSize: 16,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    ...shadow,
  },
  logoutCard: {
    marginTop: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 6,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bubble: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleDanger: {
    backgroundColor: colors.errorLight,
  },
  rowText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  infoLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  infoValue: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  infoEmpty: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
  },
  menuLabel: {
    flex: 1,
    marginLeft: spacing.md,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  menuLabelDanger: {
    color: colors.error,
  },
  pressed: {
    opacity: 0.6,
  },
});
