import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radius, spacing } from '../theme/theme';
import { DEFAULT_FILTERS, validatePriceRange } from '../utils/productFilters';
import { CATEGORY_NAMES, COLOR_NAMES, SIZES, colorHex } from '../utils/productOptions';
import AppButton from './AppButton';
import AppInput from './AppInput';
import ChipSelect from './ChipSelect';

// Panneau de filtres (catégorie, taille, couleur, prix). Les choix sont appliqués au bouton « Appliquer » ;
// « Réinitialiser » remet tous les filtres à zéro (la recherche texte est conservée).
export default function FilterSheet({ visible, filters, onApply, onClose }) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(filters);
  const [priceError, setPriceError] = useState('');

  // À chaque ouverture, on repart des filtres actuellement appliqués.
  useEffect(() => {
    if (visible) {
      setDraft(filters);
      setPriceError('');
    }
  }, [visible, filters]);

  const setField = (field) => (value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field === 'minPrice' || field === 'maxPrice') setPriceError('');
  };

  const apply = () => {
    const error = validatePriceRange(draft);
    setPriceError(error);
    if (error) return;
    onApply({
      ...draft,
      minPrice: draft.minPrice.trim(),
      maxPrice: draft.maxPrice.trim(),
    });
  };

  const reset = () => {
    const cleared = { ...DEFAULT_FILTERS, query: filters.query };
    setDraft(cleared);
    setPriceError('');
    onApply(cleared);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fermer les filtres" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Filtres</Text>
            <Pressable onPress={reset} hitSlop={10} accessibilityRole="button">
              <Text style={styles.reset}>Réinitialiser</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <ChipSelect
              label="Catégorie"
              options={CATEGORY_NAMES}
              value={draft.category}
              onChange={setField('category')}
              allowClear
            />
            <ChipSelect label="Taille" options={SIZES} value={draft.size} onChange={setField('size')} allowClear />
            <ChipSelect
              label="Couleur"
              options={COLOR_NAMES}
              value={draft.color}
              onChange={setField('color')}
              renderDot={colorHex}
              allowClear
            />

            <Text style={styles.priceTitle}>Prix (MAD)</Text>
            <View style={styles.priceRow}>
              <AppInput
                style={styles.priceInput}
                placeholder="Min"
                value={draft.minPrice}
                onChangeText={setField('minPrice')}
                keyboardType="numeric"
                accessibilityLabel="Prix minimum"
              />
              <Text style={styles.priceDash}>—</Text>
              <AppInput
                style={styles.priceInput}
                placeholder="Max"
                value={draft.maxPrice}
                onChangeText={setField('maxPrice')}
                keyboardType="numeric"
                accessibilityLabel="Prix maximum"
              />
            </View>
          </ScrollView>

          {/* Hors du ScrollView : le message reste visible juste au-dessus du bouton. */}
          {priceError ? <Text style={styles.error}>{priceError}</Text> : null}

          <AppButton title="Appliquer" onPress={apply} style={styles.apply} />
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '85%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 22,
    color: colors.text,
  },
  reset: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
  scroll: {
    flexGrow: 0,
  },
  priceTitle: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  priceInput: {
    flex: 1,
    marginBottom: spacing.sm,
  },
  priceDash: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
    marginHorizontal: spacing.sm,
    marginTop: 16,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.error,
    marginLeft: 2,
    marginTop: spacing.sm,
  },
  apply: {
    marginTop: spacing.md,
  },
});
