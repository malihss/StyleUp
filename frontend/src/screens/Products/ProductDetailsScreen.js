import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import AppButton from '../../components/AppButton';
import Avatar from '../../components/Avatar';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import { deleteProduct, getProduct } from '../../services/productService';
import { colors, fonts, radius, shadow, spacing } from '../../theme/theme';
import { confirmAction, notify } from '../../utils/confirm';
import { formatDate, formatMonthYear, formatPrice } from '../../utils/format';
import { colorHex } from '../../utils/productOptions';

function Detail({ icon, label, value, dot }) {
  return (
    <View style={styles.detail}>
      <View style={styles.detailIcon}>
        {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : <Ionicons name={icon} size={17} color={colors.primary} />}
      </View>
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

// Fiche d'un vêtement : photo, nom, description, prix en MAD, taille, couleur, catégorie, état
// et informations du vendeur. Le propriétaire voit en plus « Modifier » et « Supprimer ».
export default function ProductDetailsScreen({ navigation, route }) {
  const { productId } = route.params;
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setProduct(await getProduct(productId));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  // Rechargé à chaque retour sur l'écran (ex. après une modification).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const isOwner = Boolean(product) && product.userId === user.id;

  const onDelete = () =>
    confirmAction({
      title: "Supprimer l'annonce",
      message: `Voulez-vous vraiment supprimer « ${product.title} » ? Cette action est définitive.`,
      confirmLabel: 'Supprimer',
      destructive: true,
      onConfirm: async () => {
        setDeleting(true);
        setError('');
        try {
          await deleteProduct(product.id);
          notify('Annonce supprimée', 'Votre annonce a bien été supprimée.');
          navigation.goBack();
        } catch (err) {
          setError(err.message);
          setDeleting(false);
        }
      },
    });

  if (loading) {
    return <ActivityIndicator style={styles.center} size="large" color={colors.primary} />;
  }

  if (!product) {
    return (
      <View style={[styles.center, styles.centerPadding]}>
        <FormError message={error || "Cette annonce n'existe plus."} />
        <AppButton title="Retour" variant="outline" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const seller = product.seller ?? {};
  const sellerName = [seller.firstName, seller.lastName].filter(Boolean).join(' ') || 'Vendeur StyleUp';
  const sellerSince = formatMonthYear(seller.memberSince);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" accessibilityLabel={product.title} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Ionicons name="shirt-outline" size={64} color={colors.accent} />
        </View>
      )}

      <View style={styles.body}>
        <FormError message={error} />

        <View style={styles.titleRow}>
          <Text style={styles.title}>{product.title}</Text>
        </View>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        {product.external ? (
          <Text style={styles.published}>
            Boutique UK · £{product.priceGBP.toFixed(2)}
            {product.compareAtGBP ? ` (au lieu de £${product.compareAtGBP.toFixed(2)})` : ''}
            {product.brand ? ` · ${product.brand}` : ''}
          </Text>
        ) : (
          <Text style={styles.published}>Publié le {formatDate(product.createdAt)}</Text>
        )}

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <Text style={styles.sectionTitle}>Détails</Text>
        <View style={styles.card}>
          <View style={styles.detailRow}>
            <Detail icon="pricetag-outline" label="Catégorie" value={product.category} />
            <Detail icon="resize-outline" label="Taille" value={product.size} />
          </View>
          <View style={styles.detailRow}>
            <Detail label="Couleur" value={product.color} dot={colorHex(product.color)} />
            <Detail icon="ribbon-outline" label="État" value={product.condition} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Vendeur</Text>
        <View style={[styles.card, styles.sellerCard]}>
          <Avatar user={seller} size={52} />
          <View style={styles.sellerText}>
            <Text style={styles.sellerName}>
              {sellerName}
              {isOwner ? ' (vous)' : ''}
            </Text>
            {seller.city ? (
              <View style={styles.sellerLine}>
                <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                <Text style={styles.sellerMeta}>{seller.city}</Text>
              </View>
            ) : null}
            {sellerSince ? <Text style={styles.sellerMeta}>Membre depuis {sellerSince}</Text> : null}
          </View>
        </View>

        {product.external && product.shopUrl ? (
          <View style={styles.actions}>
            <AppButton
              title={`Voir sur ${product.shopDomain ?? 'la boutique'}`}
              icon="open-outline"
              onPress={() => Linking.openURL(product.shopUrl).catch(() => notify('Erreur', "Impossible d'ouvrir la boutique."))}
            />
          </View>
        ) : null}

        {isOwner ? (
          <View style={styles.actions}>
            <AppButton
              title="Modifier mon annonce"
              icon="create-outline"
              onPress={() => navigation.navigate('ProductForm', { productId: product.id })}
              disabled={deleting}
            />
            <AppButton
              title="Supprimer l'annonce"
              icon="trash-outline"
              variant="outline"
              onPress={onDelete}
              loading={deleting}
              style={styles.deleteButton}
            />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerPadding: {
    justifyContent: 'center',
    padding: spacing.lg,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: colors.accentLight,
  },
  noImage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontFamily: fonts.title,
    fontSize: 24,
    lineHeight: 31,
    color: colors.text,
  },
  price: {
    fontFamily: fonts.semibold,
    fontSize: 22,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  published: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: fonts.titleMedium,
    fontSize: 16,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    ...shadow,
  },
  detailRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs + 2,
  },
  detail: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  detailText: {
    flex: 1,
    marginLeft: spacing.sm + 2,
  },
  detailLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  detailValue: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
  },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  sellerName: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
  },
  sellerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  sellerMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 2,
  },
  actions: {
    marginTop: spacing.lg,
  },
  deleteButton: {
    marginTop: spacing.sm + 4,
  },
});
