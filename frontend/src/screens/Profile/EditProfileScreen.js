import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import Avatar from '../../components/Avatar';
import FormError from '../../components/FormError';
import PhotoSourceSheet from '../../components/PhotoSourceSheet';
import { useAuth } from '../../context/AuthContext';
import { pickAvatar } from '../../services/imageService';
import { colors, fonts, radius, shadow, spacing } from '../../theme/theme';
import { hasErrors, validatePasswordChange, validateProfile } from '../../utils/validation';

function notify(title, message) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function EditProfileScreen({ navigation }) {
  const { user, updateProfile, changePassword } = useAuth();

  // --- Informations personnelles ---
  const [form, setForm] = useState({
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    phone: user.phone ?? '',
    address: user.address ?? '',
    avatar: user.avatar ?? '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  // --- Photo de profil ---
  const [sheetVisible, setSheetVisible] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');

  // --- Mot de passe ---
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordApiError, setPasswordApiError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const setField = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const setPasswordField = (field) => (value) => {
    setPasswords((current) => ({ ...current, [field]: value }));
    setPasswordErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onPhotoSource = async (source) => {
    setSheetVisible(false);
    setPhotoError('');
    if (source === 'remove') {
      setForm((current) => ({ ...current, avatar: '' }));
      return;
    }
    setPhotoLoading(true);
    try {
      const avatar = await pickAvatar(source);
      if (avatar) {
        setForm((current) => ({ ...current, avatar }));
      }
    } catch (error) {
      setPhotoError(error.message || "Impossible de charger la photo. Réessayez.");
    } finally {
      setPhotoLoading(false);
    }
  };

  const photoChanged = form.avatar !== (user.avatar ?? '');

  const onSave = async () => {
    const formErrors = validateProfile(form);
    setErrors(formErrors);
    setApiError('');
    if (hasErrors(formErrors)) return;

    setSaving(true);
    try {
      await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        avatar: form.avatar,
      });
      notify('Profil mis à jour', 'Vos informations ont bien été enregistrées.');
      navigation.goBack();
    } catch (error) {
      setApiError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async () => {
    const formErrors = validatePasswordChange(passwords);
    setPasswordErrors(formErrors);
    setPasswordApiError('');
    if (hasErrors(formErrors)) return;

    setChangingPassword(true);
    try {
      await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      notify('Mot de passe modifié', 'Votre nouveau mot de passe est actif.');
    } catch (error) {
      // 400 sur /login = ancien mot de passe incorrect.
      setPasswordApiError(error.status === 400 ? 'Le mot de passe actuel est incorrect.' : error.message);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatar}>
          <Pressable
            onPress={() => setSheetVisible(true)}
            disabled={photoLoading}
            accessibilityRole="button"
            accessibilityLabel="Changer la photo de profil"
          >
            <Avatar user={{ ...user, ...form }} size={104} showBadge loading={photoLoading} />
          </Pressable>
          <Pressable onPress={() => setSheetVisible(true)} disabled={photoLoading} hitSlop={8}>
            <Text style={styles.photoLink}>{form.avatar ? 'Changer la photo' : 'Ajouter une photo'}</Text>
          </Pressable>
          {photoChanged ? <Text style={styles.photoHint}>N'oubliez pas d'enregistrer pour appliquer la photo.</Text> : null}
          {photoError ? <View style={styles.photoError}><FormError message={photoError} /></View> : null}
        </View>

        <PhotoSourceSheet
          visible={sheetVisible}
          onClose={() => setSheetVisible(false)}
          onSelect={onPhotoSource}
          canRemove={Boolean(form.avatar)}
        />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          <FormError message={apiError} />
          <AppInput label="Prénom" value={form.firstName} onChangeText={setField('firstName')} error={errors.firstName} />
          <AppInput label="Nom" value={form.lastName} onChangeText={setField('lastName')} error={errors.lastName} />
          <AppInput label="Email" icon="mail-outline" value={user.email} editable={false} />
          <AppInput
            label="Téléphone"
            icon="call-outline"
            placeholder="06 00 00 00 00"
            value={form.phone}
            onChangeText={setField('phone')}
            error={errors.phone}
            keyboardType="phone-pad"
          />
          <AppInput
            label="Adresse"
            icon="location-outline"
            placeholder="Ville, quartier..."
            value={form.address}
            onChangeText={setField('address')}
          />
          <AppButton title="Enregistrer" icon="checkmark" onPress={onSave} loading={saving} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Changer le mot de passe</Text>
          <FormError message={passwordApiError} />
          <AppInput
            label="Mot de passe actuel"
            value={passwords.currentPassword}
            onChangeText={setPasswordField('currentPassword')}
            error={passwordErrors.currentPassword}
            secure
            autoCapitalize="none"
          />
          <AppInput
            label="Nouveau mot de passe"
            value={passwords.newPassword}
            onChangeText={setPasswordField('newPassword')}
            error={passwordErrors.newPassword}
            secure
            autoCapitalize="none"
          />
          <AppInput
            label="Confirmer le nouveau mot de passe"
            value={passwords.confirmPassword}
            onChangeText={setPasswordField('confirmPassword')}
            error={passwordErrors.confirmPassword}
            secure
            autoCapitalize="none"
          />
          <AppButton
            title="Modifier le mot de passe"
            variant="outline"
            onPress={onChangePassword}
            loading={changingPassword}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  avatar: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  photoLink: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.primary,
    marginTop: spacing.sm + 4,
  },
  photoHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  photoError: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md + 4,
    padding: spacing.md + 4,
    marginBottom: spacing.md,
    ...shadow,
  },
  sectionTitle: {
    fontFamily: fonts.titleMedium,
    fontSize: 17,
    color: colors.text,
    marginBottom: spacing.md,
  },
});
