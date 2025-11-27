import { useState } from 'react'
import { View, TextInput, FlatList, Text, Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useProductSearch } from '../../hooks/useProductSearch'
import LoadingSpinner from '../ui/LoadingSpinner'

/**
 * Search bar with autocomplete for products
 */
export default function ProductSearchBar({ onSelectProduct }) {
  const [query, setQuery] = useState('')
  const [showResults, setShowResults] = useState(false)
  const { results, loading } = useProductSearch(query)

  const handleSelectProduct = (product) => {
    setQuery('')
    setShowResults(false)
    onSelectProduct?.(product)
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.input}
          placeholder="Search products by name or brand..."
          value={query}
          onChangeText={(text) => {
            setQuery(text)
            setShowResults(text.length >= 2)
          }}
          onFocus={() => setShowResults(query.length >= 2)}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </Pressable>
        )}
      </View>

      {showResults && (
        <View style={styles.resultsContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <LoadingSpinner size="small" />
            </View>
          ) : results.length > 0 ? (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.resultItem}
                  onPress={() => handleSelectProduct(item)}
                >
                  <View style={styles.resultInfo}>
                    <Text style={styles.brand}>{item.brand}</Text>
                    <Text style={styles.productName} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scoreBadge,
                      {
                        backgroundColor:
                          item.overall_score >= 80
                            ? '#10B981'
                            : item.overall_score >= 50
                            ? '#F59E0B'
                            : '#EF4444',
                      },
                    ]}
                  >
                    <Text style={styles.scoreText}>{item.overall_score}</Text>
                  </View>
                </Pressable>
              )}
              style={styles.resultsList}
              keyboardShouldPersistTaps="handled"
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    zIndex: 1000,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  resultsContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    maxHeight: 320,
  },
  resultsList: {
    maxHeight: 320,
  },
  loadingContainer: {
    padding: 24,
    alignItems: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  resultInfo: {
    flex: 1,
  },
  brand: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  productName: {
    fontSize: 14,
    color: '#111827',
  },
  scoreBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
})
