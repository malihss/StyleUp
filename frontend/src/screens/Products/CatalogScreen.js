import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import FilterSheet from '../../components/FilterSheet';
import FormError from '../../components/FormError';
import ProductCard from '../../components/ProductCard';
import SearchBar from '../../components/SearchBar';
import { useAuth } from '../../context/AuthContext';
import useProductList from '../../hooks/useProductList';
import { getProducts } from '../../services/productService';
import { colors, fonts, spacing } from '../../theme/theme';
import { DEFAULT_FILTERS, countActiveFilters, filterProducts, hasActiveFilters } from '../../utils/productFilters';

const GAP = spacing.sm + 4;

// Catalogue : tous les vêtements en grille de 2 colonnes, avec recherche par nom et filtres
// (catégorie, taille, couleur, prix). Paramètres optionnels : { query, category } (depuis l'accueil).
export default function CatalogScreen({ navigation, route }) {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const { products, loading, error, refreshing, refresh, retry } = useProductList(getProducts);

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    query: route.params?.query ?? '',
    category: route.params?.category ?? '',
  });
  const [sheetVisible, setSheetVisible] = useState(false);

  // Si l'écran est déjà ouvert et reçoit de nouveaux paramètres, on les applique.
  useEffect(() => {
    const { query, category } = route.params ?? {};
    if (query !== undefined || category !== undefined) {
      setFilters({ ...DEFAULT_FILTERS, query: query ?? '', category: category ?? '' });
    }
  }, [route.params]);

  const visibleProducts = useMemo(() => filterProducts(products, filters), [products, filters]);
  const activeCount = countActiveFilters(filters);
  const filtering = hasActiveFilters(filters);
  const cardWidth = (width - spacing.md * 2 - GAP) / 2;

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const header = (
    <View>
      <SearchBar
        value={filters.query}
        onChangeText={(query) => setFilters((current) => ({ ...current, query }))}
        onFilterPress={() => setSheetVisible(true)}
        filterCount={activeCount}
      />
      <View style={styles.summary}>
        <Text style={styles.count}>
          {visibleProducts.length} article{visibleProducts.length > 1 ? 's' : ''}
          {filters.category ? ` · ${filters.category}` : ''}
        </Text>
        {filtering ? (
          <Pressable onPress={resetFilters} hitSlop={10} accessibilityRole="button">
            <Text style={styles.reset}>Réinitialiser les filtres</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  if (loading) {
    return <ActivityIndicator style={styles.loader} size="large" color={colors.primary} />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={error ? [] : visibleProducts}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            width={cardWidth}
            isOwn={item.userId === user.id}
            onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}
          />
        )}
        ListEmptyComponent={
          error ? (
            <View style={styles.message}>
              <FormError message={error} />
              <AppButton title="Réessayer" variant="outline" onPress={retry} />
            </View>
          ) : filtering ? (
            <EmptyState
              icon="search-outline"
              title="Aucun résultat"
              message="Essayez avec d'autres mots ou retirez quelques filtres."
              actionLabel="Réinitialiser les filtres"
              onAction={resetFilters}
            />
          ) : (
            <EmptyState
              title="Le catalogue est vide"
              message="Aucune annonce n'a encore été publiée."
              actionLabel="Publier une annonce"
              onAction={() => navigation.navigate('ProductForm')}
            />
          )
        }
      />

      <FilterSheet
        visible={sheetVisible}
        filters={filters}
        onClose={() => setSheetVisible(false)}
        onApply={(next) => {
          setFilters(next);
          setSheetVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: GAP,
  },
  loader: {
    flex: 1,
    backgroundColor: colors.background,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  count: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  reset: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
  message: {
    marginTop: spacing.lg,
  },
});
