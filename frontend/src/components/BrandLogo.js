import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, fonts } from '../theme/theme';

// Logo StyleUp : un cintre + le nom en serif.
export default function BrandLogo({ size = 'md', color = colors.white }) {
  const big = size === 'lg';
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="hanger" size={big ? 44 : 32} color={color} />
      <Text style={[styles.name, { color, fontSize: big ? 30 : 22 }]}>StyleUp</Text>
      <Text style={[styles.tagline, { color }]}>FASHION STORE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  name: {
    fontFamily: fonts.title,
    marginTop: -4,
  },
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 3,
    opacity: 0.8,
  },
});
