import { useEffect } from 'react'
import { View, Text, FlatList, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import ProductCard from '../../components/features/ProductCard'
import EmptyState from '../../components/ui/EmptyState'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { useFavorites } from '../../hooks/useFavorites'

/**
 * Favorites screen
 */
export default function FavoritesScreen() {
  const router = useRouter()
  const { favorites, loading, refreshFavorites } = useFavorites()

  useEffect(() => {
    refreshFavorites()
  }, [])

  if (loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
        </View>
      </SafeAreaWrapper>
    )
  }

  if (favorites.length === 0) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <Text style={styles.title}>Favorites</Text>
          <EmptyState
            icon="heart-outline"
            title="No favorites yet"
            description="Save products for quick access and recall notifications"
            action={{
              label: 'Find Products',
              onPress: () => router.push('/(tabs)'),
            }}
          />
        </View>
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
          <Text style={styles.count}>{favorites.length} products</Text>
        </View>

        {/* Favorites List */}
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductCard
              product={item.product}
              onPress={() => router.push(`/(product)/${item.product.id}`)}
              isFavorite
            />
          )}
          contentContainerStyle={styles.list}
        />
      </View>
    </SafeAreaWrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  count: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 24,
  },
})
