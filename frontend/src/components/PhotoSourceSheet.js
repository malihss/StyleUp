import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, spacing } from '../theme/theme';

// Menu qui monte du bas de l'écran : prendre une photo, choisir dans la galerie, supprimer.
export default function PhotoSourceSheet({ visible, onClose, onSelect, canRemove }) {
  const insets = useSafeAreaInsets();

  const options = [
    { key: 'camera', icon: 'camera-outline', label: 'Prendre une photo' },
    { key: 'library', icon: 'images-outline', label: 'Choisir dans la galerie' },
    ...(canRemove ? [{ key: 'remove', icon: 'trash-outline', label: 'Supprimer la photo', danger: true }] : []),
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fermer" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.handle} />
        <Text style={styles.title}>Photo de profil</Text>

        {options.map((option) => (
          <Pressable
            key={option.key}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            onPress={() => onSelect(option.key)}
            accessibilityRole="button"
          >
            <View style={[styles.bubble, option.danger && styles.bubbleDanger]}>
              <Ionicons name={option.icon} size={20} color={option.danger ? colors.error : colors.primary} />
            </View>
            <Text style={[styles.label, option.danger && styles.labelDanger]}>{option.label}</Text>
          </Pressable>
        ))}

        <Pressable style={({ pressed }) => [styles.cancel, pressed && styles.pressed]} onPress={onClose}>
          <Text style={styles.cancelText}>Annuler</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(42,18,21,0.45)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm + 4,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 4,
  },
  bubble: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  bubbleDanger: {
    backgroundColor: colors.errorLight,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  labelDanger: {
    color: colors.error,
  },
  cancel: {
    marginTop: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.input,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
});
