import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, shadow, spacing } from '../theme/theme';

// Barre d'onglets personnalisée (style de la maquette : barre bordeaux arrondie et flottante,
// l'onglet actif est une pastille blanche avec son libellé).
export default function TabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.sm + 4) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const iconName = options.tabBarIconName;
          const label = options.title ?? route.name;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={[styles.item, focused && styles.itemActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
            >
              <Ionicons
                name={focused ? iconName : `${iconName}-outline`}
                size={21}
                color={focused ? colors.primary : 'rgba(255,255,255,0.85)'}
              />
              {focused ? <Text style={styles.label} numberOfLines={1}>{label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    padding: spacing.sm,
    ...shadow,
    shadowOpacity: 0.25,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    minWidth: 44,
    borderRadius: 22,
    paddingHorizontal: spacing.sm + 2,
  },
  itemActive: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.primary,
    marginLeft: 6,
  },
});
