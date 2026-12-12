import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radius, shadow, spacing } from '../theme/theme';
import { formatPrice } from '../utils/format';

// Carte produit : photo, prix, titre, taille. `width` fixe la largeur (grille 2 colonnes ou carrousel).
// isOwn : petite pastille « Mon annonce » quand l'annonce appartient à l'utilisateur connecté.
export default function ProductCard({ product, width, onPress, isOwn = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${product.title}, ${formatPrice(product.price)}`}
    >
      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.noImage]}>
            <Ionicons name="shirt-outline" size={38} color={colors.accent} />
          </View>
        )}
        {isOwn ? (
          <View style={styles.ownBadge}>
            <Text style={styles.ownBadgeText}>Mon annonce</Text>
          </View>
        ) : null}
        {product.external ? (
          <View style={[styles.ownBadge, styles.ukBadge]}>
            <Text style={[styles.ownBadgeText, styles.ukBadgeText]}>Boutique UK</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.info}>
        <Text style={styles.price}>
          {formatPrice(product.price)}
          {product.priceGBP ? <Text style={styles.priceGBP}>  · £{product.priceGBP.toFixed(2)}</Text> : null}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[product.size, product.condition].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    ...shadow,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  imageWrap: {
    aspectRatio: 4 / 5,
    backgroundColor: colors.accentLight,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ukBadge: {
    backgroundColor: colors.white,
  },
  ukBadgeText: {
    color: colors.primary,
  },
  priceGBP: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
  ownBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  ownBadgeText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.white,
  },
  info: {
    padding: spacing.sm + 4,
  },
  price: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
});
