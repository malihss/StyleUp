import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import AuthLayout from '../../components/AuthLayout';
import Checkbox from '../../components/Checkbox';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import { colors, fonts, spacing } from '../../theme/theme';
import { hasErrors, PASSWORD_MIN_LENGTH, validateRegister } from '../../utils/validation';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
};

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Met à jour un champ et efface son message d'erreur.
  const setField = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onSubmit = async () => {
    const formErrors = validateRegister(form);
    setErrors(formErrors);
    setApiError('');
    if (hasErrors(formErrors)) return;

    setLoading(true);
    try {
      await signUp(form); // l'utilisateur est connecté directement après l'inscription
    } catch (error) {
      setApiError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Renseignez vos informations ci-dessous pour rejoindre la communauté StyleUp."
      onBack={() => navigation.goBack()}
    >
      <FormError message={apiError} />

      <View style={styles.row}>
        <AppInput
          label="Prénom"
          placeholder="Prénom"
          value={form.firstName}
          onChangeText={setField('firstName')}
          error={errors.firstName}
          autoComplete="given-name"
          style={styles.half}
        />
        <AppInput
          label="Nom"
          placeholder="Nom"
          value={form.lastName}
          onChangeText={setField('lastName')}
          error={errors.lastName}
          autoComplete="family-name"
          style={styles.half}
        />
      </View>

      <AppInput
        label="Email"
        icon="mail-outline"
        placeholder="nom@exemple.com"
        value={form.email}
        onChangeText={setField('email')}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <AppInput
        label="Mot de passe"
        icon="lock-closed-outline"
        placeholder={`${PASSWORD_MIN_LENGTH} caractères minimum`}
        value={form.password}
        onChangeText={setField('password')}
        error={errors.password}
        secure
        autoCapitalize="none"
        textContentType="newPassword"
      />
      <AppInput
        label="Confirmer le mot de passe"
        icon="lock-closed-outline"
        placeholder="Répétez le mot de passe"
        value={form.confirmPassword}
        onChangeText={setField('confirmPassword')}
        error={errors.confirmPassword}
        secure
        autoCapitalize="none"
      />

      <Checkbox
        checked={form.acceptTerms}
        onChange={setField('acceptTerms')}
        label="J'accepte les conditions d'utilisation"
        error={errors.acceptTerms}
      />

      <AppButton title="S'inscrire" onPress={onSubmit} loading={loading} style={styles.submit} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Déjà un compte ? </Text>
        <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
          <Text style={styles.link}>Se connecter</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm + 4,
  },
  half: {
    flex: 1,
  },
  submit: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
    fontSize: 13,
  },
  link: {
    fontFamily: fonts.semibold,
    color: colors.primary,
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
