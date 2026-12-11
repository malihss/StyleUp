import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, spacing } from '../theme/theme';

// Champ de saisie avec libellé, icône, message d'erreur et bouton "afficher le mot de passe".
const AppInput = forwardRef(function AppInput({ label, icon, error, secure = false, editable = true, style, inputStyle, ...inputProps }, ref) {
  const [hidden, setHidden] = useState(secure);
  const [focused, setFocused] = useState(false);

  const iconColor = error ? colors.error : focused ? colors.primary : colors.textMuted;

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.field,
          focused && styles.fieldFocused,
          error && styles.fieldError,
          !editable && styles.fieldDisabled,
        ]}
      >
        {icon ? <Ionicons name={icon} size={19} color={iconColor} style={styles.icon} /> : null}
        <TextInput
          ref={ref}
          style={[styles.input, !editable && styles.inputDisabled, inputStyle]}
          placeholderTextColor="#B9A8AA"
          selectionColor={colors.primary}
          secureTextEntry={hidden}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          {...inputProps}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            hitSlop={10}
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
          >
            <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
        {!editable ? <Ionicons name="lock-closed" size={15} color={colors.textMuted} /> : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color={colors.error} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
});

export default AppInput;

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
    marginBottom: spacing.xs + 2,
    marginLeft: 2,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.input,
    borderRadius: radius.md,
    backgroundColor: colors.input,
    paddingHorizontal: spacing.md,
  },
  fieldFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.error,
    backgroundColor: colors.surface,
  },
  fieldDisabled: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accentLight,
  },
  icon: {
    marginRight: spacing.sm + 2,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    paddingVertical: spacing.sm + 4,
  },
  inputDisabled: {
    color: colors.textMuted,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs + 2,
    marginLeft: 2,
  },
  error: {
    fontFamily: fonts.regular,
    color: colors.error,
    fontSize: 12,
    marginLeft: 4,
  },
});
