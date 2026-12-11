import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, shadow, spacing } from '../theme/theme';

// Barre de recherche arrondie. Si `onFilterPress` est fourni, un bouton « filtres » s'affiche
// (avec une pastille indiquant le nombre de filtres actifs).
export default function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onFilterPress,
  filterCount = 0,
  placeholder = 'Rechercher un vêtement…',
  autoFocus = false,
  style,
}) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.field}>
        <Ionicons name="search" size={19} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => onSubmit?.(value)}
          placeholder={placeholder}
          placeholderTextColor="#B9A8AA"
          selectionColor={colors.primary}
          returnKeyType="search"
          autoFocus={autoFocus}
          autoCorrect={false}
          accessibilityLabel="Rechercher un vêtement"
        />
        {value ? (
          <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Effacer la recherche">
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {onFilterPress ? (
        <Pressable
          onPress={onFilterPress}
          style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={filterCount ? `Filtres, ${filterCount} actifs` : 'Filtres'}
        >
          <Ionicons name="options-outline" size={22} color={colors.white} />
          {filterCount > 0 ? (
            <View style={styles.count}>
              <Text style={styles.countText}>{filterCount}</Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    ...shadow,
  },
  input: {
    flex: 1,
    minWidth: 0, // sans cela, le champ déborde sur le web et masque le bouton « effacer »
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    marginLeft: spacing.sm,
    paddingVertical: 0,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  count: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.primary,
  },
});
