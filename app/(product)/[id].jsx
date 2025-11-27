import { useEffect, useState } from 'react'
import { View, Text, ScrollView, Image, StyleSheet, Pressable, Share, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import Header from '../../components/layout/Header'
import SafetyScore from '../../components/ui/SafetyScore'
import ContaminantBar from '../../components/ui/ContaminantBar'
import RecallAlert from '../../components/features/RecallAlert'
import ProFeatureGate from '../../components/features/ProFeatureGate'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Button from '../../components/ui/Button'
import { getProduct, getProductRecalls } from '../../lib/api'
import { useFavorites } from '../../hooks/useFavorites'
import { useSubscription } from '../../hooks/useSubscription'

/**
 * Product detail screen
 */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const { isPro } = useSubscription()
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites()
  const [product, setProduct] = useState(null)
  const [recalls, setRecalls] = useState([])
  const [loading, setLoading] = useState(true)
  const [favorited, setFavorited] = useState(false)

  // Helper to get contaminant value from lab results
  const getContaminantValue = (contaminantName) => {
    if (!product?.lab_results?.[0]?.contaminants) return 0
    const contaminant = product.lab_results[0].contaminants.find(
      c => c.contaminant_name === contaminantName
    )
    return contaminant?.amount_detected || 0
  }

  useEffect(() => {
    loadProduct()
    loadRecalls()
    checkFavorite()
  }, [id])

  const loadProduct = async () => {
    try {
      const data = await getProduct(id)
      setProduct(data)
    } catch (err) {
      console.error('Error loading product:', err)
      Alert.alert('Error', 'Unable to load product details')
    } finally {
      setLoading(false)
    }
  }

  const loadRecalls = async () => {
    try {
      const data = await getProductRecalls(id)
      setRecalls(data)
    } catch (err) {
      console.error('Error loading recalls:', err)
    }
  }

  const checkFavorite = async () => {
    const favorite = await isFavorite(id)
    setFavorited(favorite)
  }

  const toggleFavorite = async () => {
    if (favorited) {
      await removeFromFavorites(id)
      setFavorited(false)
    } else {
      await addToFavorites(id)
      setFavorited(true)
    }
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${product.name} on SafeBaby - Safety Score: ${product.overall_score}/100`,
        url: `https://safebaby.co/products/${product.id}`,
      })
    } catch (err) {
      console.error('Share error:', err)
    }
  }

  if (loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
        </View>
      </SafeAreaWrapper>
    )
  }

  if (!product) {
    return (
      <SafeAreaWrapper>
        <Header title="Product Not Found" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Unable to load product</Text>
          <Button onPress={() => router.back()} variant="primary">
            Go Back
          </Button>
        </View>
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <Header
        title="Product Details"
        rightAction={
          <Pressable onPress={toggleFavorite} hitSlop={12}>
            <Ionicons
              name={favorited ? 'heart' : 'heart-outline'}
              size={28}
              color={favorited ? '#EF4444' : '#111827'}
            />
          </Pressable>
        }
      />

      <ScrollView style={styles.container}>
        {/* Recall Alert */}
        {recalls.length > 0 && <RecallAlert recall={recalls[0]} />}

        {/* Product Header */}
        <View style={styles.productHeader}>
          {product.image_url && (
            <Image
              source={{ uri: product.image_url }}
              style={styles.productImage}
              resizeMode="contain"
            />
          )}
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.productName}>{product.name}</Text>
        </View>

        {/* Safety Score */}
        <View style={styles.scoreSection}>
          <SafetyScore score={product.overall_score} size="large" />
        </View>

        {/* Contaminant Levels */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Heavy Metal Levels</Text>
          {isPro ? (
            <View style={styles.contaminantList}>
              <ContaminantBar
                name="Lead"
                value={getContaminantValue('Lead')}
                fdaLimit={10}
              />
              <ContaminantBar
                name="Arsenic"
                value={getContaminantValue('Arsenic')}
                fdaLimit={10}
              />
              <ContaminantBar
                name="Cadmium"
                value={getContaminantValue('Cadmium')}
                fdaLimit={5}
              />
              <ContaminantBar
                name="Mercury"
                value={getContaminantValue('Mercury')}
                fdaLimit={2}
              />
            </View>
          ) : (
            <ProFeatureGate featureName="detailed contaminant levels">
              <View style={styles.contaminantList}>
                <ContaminantBar
                  name="Lead"
                  value={getContaminantValue('Lead')}
                  fdaLimit={10}
                />
                <ContaminantBar
                  name="Arsenic"
                  value={getContaminantValue('Arsenic')}
                  fdaLimit={10}
                />
                <ContaminantBar
                  name="Cadmium"
                  value={getContaminantValue('Cadmium')}
                  fdaLimit={5}
                />
                <ContaminantBar
                  name="Mercury"
                  value={getContaminantValue('Mercury')}
                  fdaLimit={2}
                />
              </View>
            </ProFeatureGate>
          )}
        </View>

        {/* Lab Testing Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lab Testing</Text>
          <View style={styles.labInfo}>
            <View style={styles.labItem}>
              <Ionicons name="flask" size={20} color="#6B7280" />
              <Text style={styles.labText}>
                Tested by {product.lab_results?.[0]?.lab_name || 'Independent Lab'}
              </Text>
            </View>
            <View style={styles.labItem}>
              <Ionicons name="calendar" size={20} color="#6B7280" />
              <Text style={styles.labText}>
                {product.lab_results?.[0]?.test_date
                  ? new Date(product.lab_results[0].test_date).toLocaleDateString()
                  : 'Recent'}
              </Text>
            </View>
            {product.lab_results?.[0]?.report_url && (
              <View style={styles.labItem}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={[styles.labText, { color: '#10B981' }]}>
                  Verified Data
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            onPress={handleShare}
            variant="secondary"
            size="large"
            style={{ flex: 1 }}
          >
            Share Results
          </Button>
        </View>
      </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
  },
  productHeader: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  productImage: {
    width: 200,
    height: 200,
    marginBottom: 24,
  },
  brand: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  productName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  scoreSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  section: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  contaminantList: {
    gap: 16,
  },
  labInfo: {
    gap: 12,
  },
  labItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  labText: {
    fontSize: 14,
    color: '#6B7280',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
})
