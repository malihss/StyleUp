import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import EmptyState from '../../components/EmptyState';
import FormError from '../../components/FormError';
import CategoryIcon from '../../components/CategoryIcon';
import ProductCard from '../../components/ProductCard';
import SearchBar from '../../components/SearchBar';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import useProductList from '../../hooks/useProductList';
import { getProducts } from '../../services/productService';
import { buttonShadow, colors, fonts, radius, spacing } from '../../theme/theme';
import { CATEGORIES } from '../../utils/productOptions';

const NEWEST_COUNT = 8;
const GRID_PREVIEW_COUNT = 6;
const NEWEST_CARD_WIDTH = 156;
const GRID_GAP = spacing.sm + 4;

function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');

  const { products, loading, error, refreshing, refresh, retry } = useProductList(getProducts);

  // Les produits arrivent déjà triés du plus récent au plus ancien.
  const newest = useMemo(() => products.slice(0, NEWEST_COUNT), [products]);
  const gridProducts = useMemo(() => products.slice(0, GRID_PREVIEW_COUNT), [products]);
  const gridCardWidth = (width - spacing.md * 2 - GRID_GAP) / 2;

  const openCatalog = useCallback((params) => navigation.navigate('Catalog', params), [navigation]);
  const openProduct = useCallback((product) => navigation.navigate('ProductDetails', { productId: product.id }), [navigation]);

  const renderCard = (product, cardWidth) => (
    <ProductCard
      key={product.id}
      product={product}
      width={cardWidth}
      isOwn={product.userId === user.id}
      onPress={() => openProduct(product)}
    />
  );

  return (
    <View style={styles.screen}>
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        <LinearGradient
          colors={[colors.primaryDark, colors.primary]}
          style={[styles.header, { paddingTop: insets.top + spacing.md }]}
        >
          <Text style={styles.hello}>Bonjour {user.firstName} 👋</Text>
          <Text style={styles.headline}>Trouvez votre prochaine pépite</Text>
          <Text style={styles.subline}>Des vêtements d'occasion à petits prix, vendus par la communauté StyleUp.</Text>
          <SearchBar
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            onSubmit={(text) => {
              openCatalog({ query: text.trim() });
              setQuery('');
            }}
          />
        </LinearGradient>

        <SectionHeader title="Catégories" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          {CATEGORIES.map((category) => (
            <Pressable
              key={category.key}
              style={({ pressed }) => [styles.category, pressed && styles.pressed]}
              onPress={() => openCatalog({ category: category.key })}
              accessibilityRole="button"
              accessibilityLabel={`Catégorie ${category.key}`}
            >
              <View style={styles.categoryBubble}>
                <CategoryIcon category={category.key} />
              </View>
              <Text style={styles.categoryLabel} numberOfLines={2}>
                {category.key}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator style={styles.loader} size="large" color={colors.primary} />
        ) : error ? (
          <View style={styles.block}>
            <FormError message={error} />
            <AppButton title="Réessayer" variant="outline" onPress={retry} />
          </View>
        ) : products.length === 0 ? (
          <EmptyState
            title="Aucune annonce pour le moment"
            message="Soyez le premier à publier un vêtement !"
            actionLabel="Publier une annonce"
            onAction={() => navigation.navigate('ProductForm')}
          />
        ) : (
          <>
            <SectionHeader title="Nouveautés" actionLabel="Voir tout" onAction={() => openCatalog()} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.newest}>
              {newest.map((product) => (
                <View key={product.id} style={styles.newestItem}>
                  {renderCard(product, NEWEST_CARD_WIDTH)}
                </View>
              ))}
            </ScrollView>

            <SectionHeader title="Disponibles maintenant" />
            <View style={styles.grid}>{gridProducts.map((product) => renderCard(product, gridCardWidth))}</View>

            {products.length > GRID_PREVIEW_COUNT ? (
              <View style={styles.block}>
                <AppButton
                  title={`Voir les ${products.length} articles`}
                  variant="outline"
                  onPress={() => openCatalog()}
                />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
        onPress={() => navigation.navigate('ProductForm')}
        accessibilityRole="button"
        accessibilityLabel="Vendre un vêtement"
      >
        <Ionicons name="add" size={22} color={colors.white} />
        <Text style={styles.fabText}>Vendre</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 90,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.lg + 8,
    borderBottomRightRadius: radius.lg + 8,
  },
  hello: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  headline: {
    fontFamily: fonts.title,
    fontSize: 26,
    lineHeight: 34,
    color: colors.white,
    marginTop: spacing.xs,
  },
  subline: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: spacing.xs,
  },
  search: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm + 4,
  },
  sectionTitle: {
    fontFamily: fonts.titleMedium,
    fontSize: 18,
    color: colors.text,
  },
  sectionAction: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
  categories: {
    paddingHorizontal: spacing.md,
  },
  category: {
    width: 78,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  categoryBubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.xs + 2,
  },
  newest: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  newestItem: {
    marginRight: GRID_GAP,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    rowGap: GRID_GAP,
  },
  block: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  loader: {
    marginTop: spacing.xl,
  },
  pressed: {
    opacity: 0.8,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm + 4,
    paddingLeft: spacing.sm + 4,
    paddingRight: spacing.md,
    ...buttonShadow,
  },
  fabText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.white,
    marginLeft: 4,
  },
});
