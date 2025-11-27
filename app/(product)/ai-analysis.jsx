import { useEffect, useState } from 'react'
import { View, Text, ScrollView, Image, StyleSheet, Pressable } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import Header from '../../components/layout/Header'
import SafetyScore from '../../components/ui/SafetyScore'
import Button from '../../components/ui/Button'

/**
 * AI Analysis result screen - displays Claude Vision analysis results
 */
export default function AIAnalysisScreen() {
  const params = useLocalSearchParams()
  const router = useRouter()

  // Parse the analysis data from params
  const productName = params.productName || 'Unknown Product'
  const brand = params.brand || 'Unknown Brand'
  const estimatedSafety = parseInt(params.estimatedSafety) || 50
  const analysis = params.analysis || ''
  const recommendations = params.recommendations || ''
  const imageUri = params.imageUri || null

  // Determine safety status
  const getSafetyStatus = (score) => {
    if (score >= 80) return { label: 'Safe', color: '#10B981', bgColor: '#D1FAE5' }
    if (score >= 50) return { label: 'Caution', color: '#F59E0B', bgColor: '#FEF3C7' }
    return { label: 'Avoid', color: '#EF4444', bgColor: '#FEE2E2' }
  }

  const safetyStatus = getSafetyStatus(estimatedSafety)

  // Parse analysis for key concerns
  const parseAnalysis = (text) => {
    const concerns = []
    const benefits = []

    // Simple parsing - look for common keywords
    const lowerText = text.toLowerCase()

    if (lowerText.includes('lead') || lowerText.includes('heavy metal')) {
      concerns.push({ name: 'Heavy Metals', description: 'May contain concerning levels of heavy metals', risk: 'high' })
    }
    if (lowerText.includes('sodium') || lowerText.includes('salt')) {
      concerns.push({ name: 'High Sodium', description: 'Contains high sodium content', risk: 'medium' })
    }
    if (lowerText.includes('sugar') || lowerText.includes('sweetener')) {
      concerns.push({ name: 'Added Sugars', description: 'Contains added sugars or sweeteners', risk: 'medium' })
    }
    if (lowerText.includes('preservative')) {
      concerns.push({ name: 'Preservatives', description: 'Contains artificial preservatives', risk: 'low' })
    }
    if (lowerText.includes('artificial')) {
      concerns.push({ name: 'Artificial Ingredients', description: 'Contains artificial ingredients', risk: 'medium' })
    }
    if (lowerText.includes('organic')) {
      benefits.push({ name: 'Organic', description: 'Made with organic ingredients' })
    }
    if (lowerText.includes('non-gmo') || lowerText.includes('non gmo')) {
      benefits.push({ name: 'Non-GMO', description: 'Made without genetically modified ingredients' })
    }
    if (lowerText.includes('vitamin') || lowerText.includes('nutrient')) {
      benefits.push({ name: 'Nutritious', description: 'Contains vitamins and nutrients' })
    }

    return { concerns, benefits }
  }

  const { concerns, benefits } = parseAnalysis(analysis)

  return (
    <SafeAreaWrapper>
      <Header
        title="AI Analysis"
        rightAction={
          <View style={styles.aiBadge}>
            <Ionicons name="sparkles" size={16} color="#8B5CF6" />
            <Text style={styles.aiBadgeText}>AI</Text>
          </View>
        }
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        {imageUri && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: imageUri }}
              style={styles.productImage}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Product Info */}
        <View style={styles.productInfo}>
          <View style={styles.productHeader}>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>{productName}</Text>
              <Text style={styles.brand}>{brand}</Text>
            </View>
            <View style={styles.scoreContainer}>
              <SafetyScore score={estimatedSafety} size="medium" />
              <Text style={styles.aiEstimate}>AI Estimate</Text>
            </View>
          </View>

          {/* Badges */}
          <View style={styles.badges}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>Baby Food</Text>
            </View>
            <View style={styles.aiAnalysisBadge}>
              <Ionicons name="sparkles" size={12} color="#8B5CF6" />
              <Text style={styles.aiAnalysisText}>AI Analysis</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Ionicons name="warning" size={20} color={concerns.length > 0 ? '#EF4444' : '#10B981'} />
            <Text style={styles.statLabel}>Concerns</Text>
            <Text style={[styles.statValue, { color: concerns.length > 0 ? '#EF4444' : '#10B981' }]}>
              {concerns.length}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={styles.statLabel}>Benefits</Text>
            <Text style={[styles.statValue, { color: '#10B981' }]}>{benefits.length}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="flask" size={20} color="#6B7280" />
            <Text style={styles.statLabel}>Lab Tested</Text>
            <Text style={[styles.statValue, { color: '#6B7280' }]}>No</Text>
          </View>
        </View>

        {/* Analysis Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Analysis</Text>
          <View style={styles.analysisCard}>
            <Text style={styles.analysisText}>{analysis}</Text>
          </View>
        </View>

        {/* Concerns Section */}
        {concerns.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Concerns Found</Text>
            {concerns.map((concern, index) => (
              <View key={index} style={[styles.ingredientCard, styles.concernCard]}>
                <View style={styles.ingredientHeader}>
                  <View style={[styles.riskIndicator, {
                    backgroundColor: concern.risk === 'high' ? '#FEE2E2' : concern.risk === 'medium' ? '#FEF3C7' : '#F3F4F6'
                  }]}>
                    <Ionicons
                      name="alert-circle"
                      size={16}
                      color={concern.risk === 'high' ? '#EF4444' : concern.risk === 'medium' ? '#F59E0B' : '#6B7280'}
                    />
                  </View>
                  <Text style={styles.ingredientName}>{concern.name}</Text>
                </View>
                <Text style={styles.ingredientDescription}>{concern.description}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Benefits Section */}
        {benefits.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Benefits</Text>
            {benefits.map((benefit, index) => (
              <View key={index} style={[styles.ingredientCard, styles.benefitCard]}>
                <View style={styles.ingredientHeader}>
                  <View style={[styles.riskIndicator, { backgroundColor: '#D1FAE5' }]}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  </View>
                  <Text style={styles.ingredientName}>{benefit.name}</Text>
                </View>
                <Text style={styles.ingredientDescription}>{benefit.description}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recommendations Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recommendations</Text>
          <View style={styles.recommendationCard}>
            <Ionicons name="bulb" size={20} color="#3B82F6" style={styles.recommendationIcon} />
            <Text style={styles.recommendationText}>{recommendations}</Text>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={16} color="#9CA3AF" />
          <Text style={styles.disclaimerText}>
            This is an AI-estimated analysis based on the product image. For verified results
            with actual lab testing data, search for the product in our database.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            onPress={() => router.push('/(tabs)')}
            variant="primary"
            size="large"
          >
            Scan Another Product
          </Button>
          <Button
            onPress={() => router.push('/(tabs)')}
            variant="secondary"
            size="large"
            style={{ marginTop: 12 }}
          >
            Search Database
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
  imageContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    alignItems: 'center',
  },
  productImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  productInfo: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productDetails: {
    flex: 1,
    paddingRight: 16,
  },
  productName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  brand: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  scoreContainer: {
    alignItems: 'center',
  },
  aiEstimate: {
    fontSize: 11,
    color: '#8B5CF6',
    fontWeight: '500',
    marginTop: 4,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  categoryBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  aiAnalysisBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  aiAnalysisText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  statsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: 24,
    marginTop: 24,
    paddingVertical: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  analysisCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
  },
  analysisText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  ingredientCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  concernCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  benefitCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  ingredientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  riskIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ingredientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  ingredientDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginLeft: 38,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  recommendationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 22,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 24,
    marginTop: 24,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
})
