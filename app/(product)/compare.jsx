import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import Header from '../../components/layout/Header'
import ComparisonTable from '../../components/features/ComparisonTable'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Button from '../../components/ui/Button'
import { getProduct } from '../../lib/api'
import { useSubscription } from '../../hooks/useSubscription'

/**
 * Product comparison screen
 */
export default function CompareScreen() {
  const { ids } = useLocalSearchParams()
  const router = useRouter()
  const { isPro } = useSubscription()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [ids])

  const loadProducts = async () => {
    try {
      const productIds = ids.split(',')
      const productPromises = productIds.map((id) => getProduct(id))
      const loadedProducts = await Promise.all(productPromises)
      setProducts(loadedProducts)
    } catch (err) {
      console.error('Error loading products:', err)
      Alert.alert('Error', 'Unable to load products for comparison')
    } finally {
      setLoading(false)
    }
  }

  if (!isPro) {
    return (
      <SafeAreaWrapper>
        <Header title="Compare Products" />
        <View style={styles.proContainer}>
          <Text style={styles.proTitle}>Pro Feature</Text>
          <Text style={styles.proDescription}>
            Upgrade to Pro to compare products side-by-side
          </Text>
          <Button
            onPress={() => router.push('/upgrade')}
            variant="primary"
            size="large"
            style={{ marginTop: 24 }}
          >
            Upgrade to Pro
          </Button>
        </View>
      </SafeAreaWrapper>
    )
  }

  if (loading) {
    return (
      <SafeAreaWrapper>
        <Header title="Compare Products" />
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
        </View>
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <Header title="Compare Products" subtitle={`${products.length} products`} />
      <View style={styles.container}>
        <ComparisonTable products={products} />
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
  proContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  proTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  proDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
})
