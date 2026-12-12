import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/theme';

// Icône d'une catégorie de vêtements.
// Aucune bibliothèque d'icônes gratuite ne propose de robe, pantalon ou jupe :
// ces trois pictogrammes sont dessinés avec de simples View (rectangles et trapèzes).

function Trapezoid({ top, bottom, height, color }) {
  const side = (bottom - top) / 2;
  return (
    <View
      style={{
        width: top,
        height: 0,
        borderBottomWidth: height,
        borderBottomColor: color,
        borderLeftWidth: side,
        borderRightWidth: side,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
      }}
    />
  );
}

function Dress({ color }) {
  return (
    <View style={styles.center}>
      <View style={styles.straps}>
        <View style={[styles.strap, { backgroundColor: color }]} />
        <View style={[styles.strap, { backgroundColor: color }]} />
      </View>
      <View style={[styles.bodice, { backgroundColor: color }]} />
      <Trapezoid top={8} bottom={20} height={11} color={color} />
    </View>
  );
}

function Pants({ color }) {
  return (
    <View style={styles.center}>
      <View style={[styles.waistband, { backgroundColor: color }]} />
      <View style={[styles.hips, { backgroundColor: color }]} />
      <View style={styles.legs}>
        <View style={[styles.leg, { backgroundColor: color }]} />
        <View style={[styles.leg, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

function Skirt({ color }) {
  return (
    <View style={styles.center}>
      <View style={[styles.waistband, { width: 12, backgroundColor: color }]} />
      <View style={{ height: 1.5 }} />
      <Trapezoid top={12} bottom={21} height={14} color={color} />
    </View>
  );
}

const VECTOR_ICONS = {
  Hauts: 'tshirt-crew',
  'Vestes et manteaux': 'hanger',
  Accessoires: 'purse',
};

export default function CategoryIcon({ category, color = colors.primary }) {
  if (category === 'Robes') return <Dress color={color} />;
  if (category === 'Pantalons') return <Pants color={color} />;
  if (category === 'Jupes') return <Skirt color={color} />;
  return <MaterialCommunityIcons name={VECTOR_ICONS[category] ?? 'tag-outline'} size={24} color={color} />;
}

const styles = StyleSheet.create({
  center: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  straps: {
    flexDirection: 'row',
    width: 8,
    justifyContent: 'space-between',
  },
  strap: {
    width: 1.5,
    height: 3,
  },
  bodice: {
    width: 8,
    height: 6,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  waistband: {
    width: 15,
    height: 3,
    borderRadius: 1,
  },
  hips: {
    width: 15,
    height: 5,
    marginTop: 1,
  },
  legs: {
    flexDirection: 'row',
    width: 15,
    justifyContent: 'space-between',
  },
  leg: {
    width: 6.5,
    height: 13,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
  },
});
