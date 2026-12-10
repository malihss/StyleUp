import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import AuthLayout from '../../components/AuthLayout';
import Checkbox from '../../components/Checkbox';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme/theme';
import { getLastEmail } from '../../utils/storage';
import { hasErrors, validateLogin } from '../../utils/validation';

export default function LoginScreen({ navigation }) {
  const { signIn, preferences, updatePreferences } = useAuth();
  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Pré-remplit l'email de la dernière connexion (stocké localement).
  useEffect(() => {
    if (preferences.rememberEmail) {
      getLastEmail().then((saved) => saved && setEmail(saved));
    }
  }, [preferences.rememberEmail]);

  const onSubmit = async () => {
    const formErrors = validateLogin({ email, password });
    setErrors(formErrors);
    setApiError('');
    if (hasErrors(formErrors)) return;

    setLoading(true);
    try {
      await signIn(email, password);
      // Pas de navigate() : le RootNavigator affiche les écrans protégés dès que l'utilisateur est connecté.
    } catch (error) {
      setApiError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Connexion" subtitle="Ravi de vous revoir ! Connectez-vous pour continuer.">
      <FormError message={apiError} />

      <AppInput
        label="Email"
        icon="mail-outline"
        placeholder="nom@exemple.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <AppInput
        ref={passwordRef}
        label="Mot de passe"
        icon="lock-closed-outline"
        placeholder="Votre mot de passe"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secure
        autoCapitalize="none"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />

      <Checkbox
        checked={preferences.rememberEmail}
        onChange={(value) => updatePreferences({ rememberEmail: value })}
        label="Se souvenir de mon email"
      />

      <AppButton title="Se connecter" onPress={onSubmit} loading={loading} style={styles.button} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Pas encore de compte ? </Text>
        <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
          <Text style={styles.link}>S'inscrire</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  link: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
