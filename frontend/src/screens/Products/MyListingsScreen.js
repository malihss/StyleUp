import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import FormError from '../../components/FormError';
import { useAuth } from '../../context/AuthContext';
import useProductList from '../../hooks/useProductList';
import { deleteProduct, getMyProducts } from '../../services/productService';
import { colors, fonts, radius, shadow, spacing } from '../../theme/theme';
import { confirmAction } from '../../utils/confirm';
import { formatPrice } from '../../utils/format';

// « Mes annonces » : uniquement les annonces de l'utilisateur connecté (GET /products?userId=...),
// avec modification et suppression (après confirmation).
export default function MyListingsScreen({ navigation }) {
  const { user } = useAuth();
  const loader = useCallback(() => getMyProducts(user.id), [user.id]);
  const { products, loading, error, refreshing, refresh, retry } = useProductList(loader);

  const [removedIds, setRemovedIds] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const visible = products.filter((product) => !removedIds.includes(product.id));

  const onDelete = (product) =>
    confirmAction({
      title: "Supprimer l'annonce",
      message: `Voulez-vous vraiment supprimer « ${product.title} » ? Cette action est définitive.`,
      confirmLabel: 'Supprimer',
      destructive: true,
      onConfirm: async () => {
        setActionError('');
        setDeletingId(product.id);
        try {
          await deleteProduct(product.id);
          setRemovedIds((current) => [...current, product.id]);
        } catch (err) {
          setActionError(err.message);
        } finally {
          setDeletingId(null);
        }
      },
    });

  if (loading) {
    return <ActivityIndicator style={styles.loader} size="large" color={colors.primary} />;
  }

  return (
    <FlatList
      style={styles.screen}
      data={error ? [] : visible}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
      ListHeaderComponent={
        <View>
          <FormError message={actionError} />
          {!error && visible.length > 0 ? (
            <Text style={styles.count}>
              {visible.length} annonce{visible.length > 1 ? 's' : ''} publiée{visible.length > 1 ? 's' : ''}
            </Text>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Pressable
            style={styles.main}
            onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}
            accessibilityRole="button"
            accessibilityLabel={`Voir l'annonce ${item.title}`}
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.thumb} resizeMode="cover" />
            ) : (
              <View style={[styles.thumb, styles.noThumb]}>
                <Ionicons name="shirt-outline" size={26} color={colors.accent} />
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.price}>{formatPrice(item.price)}</Text>
              <Text style={styles.meta} numberOfLines={1}>
                {[item.category, item.size].filter(Boolean).join(' · ')}
              </Text>
            </View>
          </Pressable>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              onPress={() => navigation.navigate('ProductForm', { productId: item.id })}
              disabled={deletingId === item.id}
              accessibilityRole="button"
              accessibilityLabel={`Modifier ${item.title}`}
            >
              <Ionicons name="create-outline" size={18} color={colors.primary} />
              <Text style={styles.actionText}>Modifier</Text>
            </Pressable>
            <View style={styles.separator} />
            <Pressable
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              onPress={() => onDelete(item)}
              disabled={deletingId === item.id}
              accessibilityRole="button"
              accessibilityLabel={`Supprimer ${item.title}`}
            >
              {deletingId === item.id ? (
                <ActivityIndicator size="small" color={colors.error} />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                  <Text style={[styles.actionText, styles.actionDanger]}>Supprimer</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      )}
      ListEmptyComponent={
        error ? (
          <View style={styles.message}>
            <FormError message={error} />
            <AppButton title="Réessayer" variant="outline" onPress={retry} />
          </View>
        ) : (
          <EmptyState
            icon="pricetags-outline"
            title="Aucune annonce"
            message="Vous n'avez encore rien mis en vente. Publiez votre premier vêtement !"
            actionLabel="Publier une annonce"
            onAction={() => navigation.navigate('ProductForm')}
          />
        )
      }
      ListFooterComponent={
        !error && visible.length > 0 ? (
          <AppButton
            title="Publier une nouvelle annonce"
            icon="add"
            onPress={() => navigation.navigate('ProductForm')}
            style={styles.footerButton}
          />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  loader: {
    flex: 1,
    backgroundColor: colors.background,
  },
  count: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadow,
  },
  main: {
    flexDirection: 'row',
    padding: spacing.sm + 4,
  },
  thumb: {
    width: 78,
    height: 98,
    borderRadius: radius.sm,
    backgroundColor: colors.accentLight,
  },
  noThumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  price: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.primary,
    marginTop: 4,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 4,
  },
  separator: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  actionText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
    marginLeft: 6,
  },
  actionDanger: {
    color: colors.error,
  },
  pressed: {
    opacity: 0.6,
  },
  message: {
    marginTop: spacing.lg,
  },
  footerButton: {
    marginTop: spacing.sm,
  },
});
