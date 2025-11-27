import { useState, useContext } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import BarcodeScanner from '../../components/features/BarcodeScanner'
import ProductSearchBar from '../../components/features/ProductSearchBar'
import PhotoAnalyzer from '../../components/features/PhotoAnalyzer'
import Button from '../../components/ui/Button'
import { useScan } from '../../hooks/useScan'
import { ScanHistoryContext } from '../../contexts/ScanHistoryContext'

/**
 * Home/Scan screen - Main entry point
 */
export default function HomeScreen() {
  const router = useRouter()
  const { scanBarcode, loading } = useScan()
  const { addScan } = useContext(ScanHistoryContext)
  const [showPhotoAnalyzer, setShowPhotoAnalyzer] = useState(false)
  const [capturedImageUri, setCapturedImageUri] = useState(null)

  const handleBarcodeScan = async ({ barcode }) => {
    const result = await scanBarcode(barcode)

    if (result.success && result.product) {
      // Navigate to product detail
      router.push(`/(product)/${result.product.id}`)
    } else if (result.notFound) {
      // Product not found - offer AI analysis
      Alert.alert(
        'Product Not Found',
        'This product is not in our database. Would you like to analyze it with AI?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Analyze with AI',
            onPress: () => setShowPhotoAnalyzer(true),
          },
        ]
      )
    } else {
      Alert.alert('Error', result.error || 'Unable to scan product')
    }
  }

  const handleProductSelect = (product) => {
    router.push(`/(product)/${product.id}`)
  }

  const handleAIAnalysis = async (result, imageUri) => {
    setShowPhotoAnalyzer(false)
    if (result.success) {
      // Save AI analysis to scan history
      const aiScanId = `ai-${Date.now()}`
      try {
        await addScan({
          id: aiScanId,
          product_id: aiScanId,
          product: {
            id: aiScanId,
            name: result.productName || 'Unknown Product',
            brand: result.brand || 'Unknown Brand',
            overall_score: result.estimatedSafety || 50,
            image_url: imageUri,
            isAIAnalyzed: true,
          },
          scan_type: 'ai_analysis',
          scanned_at: new Date().toISOString(),
        })
      } catch (err) {
        console.error('Error saving AI scan to history:', err)
      }

      // Navigate to AI Analysis result screen
      router.push({
        pathname: '/(product)/ai-analysis',
        params: {
          productName: result.productName || 'Unknown Product',
          brand: result.brand || 'Unknown Brand',
          estimatedSafety: result.estimatedSafety?.toString() || '50',
          analysis: result.analysis || '',
          recommendations: result.recommendations || '',
          imageUri: imageUri || '',
        },
      })
    } else {
      Alert.alert('Analysis Failed', result.error || 'Unable to analyze product')
    }
  }

  if (showPhotoAnalyzer) {
    return (
      <SafeAreaWrapper>
        <PhotoAnalyzer
          onAnalysisComplete={handleAIAnalysis}
          onBack={() => setShowPhotoAnalyzer(false)}
        />
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Scan Product</Text>
          <Text style={styles.subtitle}>
            Point camera at barcode for instant safety results
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <ProductSearchBar onSelectProduct={handleProductSelect} />
        </View>

        {/* Camera Scanner */}
        <View style={styles.scannerContainer}>
          <BarcodeScanner onScan={handleBarcodeScan} />
        </View>

        {/* Alternative Action */}
        <View style={styles.actions}>
          <Button
            onPress={() => setShowPhotoAnalyzer(true)}
            variant="secondary"
            size="large"
          >
            Take Photo for AI Analysis
          </Button>
        </View>
      </View>
    </SafeAreaWrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  scannerContainer: {
    flex: 1,
    marginHorizontal: 24,
    borderRadius: 24,
    overflow: 'hidden',
  },
  actions: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
})
