import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import Avatar from '../../components/Avatar';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, shadow, spacing } from '../../theme/theme';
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
        avatar: form.avatar.trim(),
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
          <Avatar user={{ ...user, ...form }} size={88} />
        </View>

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
          <AppInput
            label="Photo de profil (URL, optionnel)"
            icon="image-outline"
            placeholder="https://..."
            value={form.avatar}
            onChangeText={setField('avatar')}
            autoCapitalize="none"
            keyboardType="url"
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.md,
  },
});
