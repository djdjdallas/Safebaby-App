import { View, Text, StyleSheet, Pressable, Linking } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import SafeAreaWrapper from '../components/layout/SafeAreaWrapper'
import Button from '../components/ui/Button'
import { useSubscription } from '../hooks/useSubscription'

/**
 * Upgrade to Pro screen
 * Deep links to web for payment (avoid App Store 30% cut)
 */
export default function UpgradeScreen() {
  const router = useRouter()
  const { refreshSubscription } = useSubscription()

  const features = [
    {
      icon: 'analytics',
      title: 'Detailed Contaminant Levels',
      description: 'See exact ppb levels for lead, arsenic, cadmium, and mercury',
    },
    {
      icon: 'git-compare',
      title: 'Product Comparison',
      description: 'Compare up to 4 products side-by-side',
    },
    {
      icon: 'bulb',
      title: 'Alternative Recommendations',
      description: 'Get personalized safer product suggestions',
    },
    {
      icon: 'document-text',
      title: 'Export Reports',
      description: 'Download PDF reports to share with pediatrician',
    },
    {
      icon: 'notifications',
      title: 'Priority Recall Alerts',
      description: 'Instant push notifications for product recalls',
    },
  ]

  const handleUpgrade = async () => {
    // Open web for payment
    const url = 'https://safebaby.co/upgrade?source=mobile'
    await Linking.openURL(url)
  }

  const handleRestorePurchases = async () => {
    // Refresh subscription status from Supabase
    await refreshSubscription()
    router.back()
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Close Button */}
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color="#111827" />
        </Pressable>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Ionicons name="star" size={24} color="#F59E0B" />
          </View>
          <Text style={styles.title}>Upgrade to Pro</Text>
          <Text style={styles.subtitle}>
            Unlock all features for complete baby food safety insights
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {features.map((feature, index) => (
            <View key={index} style={styles.feature}>
              <View style={styles.featureIcon}>
                <Ionicons name={feature.icon} size={24} color="#3B82F6" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>
                  {feature.description}
                </Text>
              </View>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            </View>
          ))}
        </View>

        {/* Pricing */}
        <View style={styles.pricing}>
          <Text style={styles.pricingTitle}>Choose Your Plan</Text>
          <View style={styles.plans}>
            <View style={styles.plan}>
              <Text style={styles.planPrice}>$5.99</Text>
              <Text style={styles.planPeriod}>per month</Text>
            </View>
            <View style={[styles.plan, styles.planRecommended]}>
              <View style={styles.recommendedBadge}>
                <Text style={styles.recommendedText}>Best Value</Text>
              </View>
              <Text style={styles.planPrice}>$59.99</Text>
              <Text style={styles.planPeriod}>per year</Text>
              <Text style={styles.planSavings}>Save $12</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            onPress={handleUpgrade}
            variant="primary"
            size="large"
          >
            Subscribe on Web
          </Button>

          <Pressable
            onPress={handleRestorePurchases}
            style={styles.restoreButton}
          >
            <Text style={styles.restoreText}>Already subscribed? Restore</Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Payment processed on safebaby.co via Stripe. Cancel anytime.
          </Text>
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
  closeButton: {
    alignSelf: 'flex-end',
    padding: 16,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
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
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  pricing: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  pricingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  plans: {
    flexDirection: 'row',
    gap: 12,
  },
  plan: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  planRecommended: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -8,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  planPeriod: {
    fontSize: 14,
    color: '#6B7280',
  },
  planSavings: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 4,
  },
  actions: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  restoreText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
})
