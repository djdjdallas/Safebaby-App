import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSubscription } from '../../hooks/useSubscription'

// Set to true during testing phase to grey out Pro features
const TESTING_MODE = true

/**
 * Pro feature gate - shows upgrade prompt for free users
 * During testing mode, shows greyed out "Coming Soon" state
 */
export default function ProFeatureGate({ children, featureName }) {
  const { isPro, loading } = useSubscription()

  // Show content if user is Pro
  if (loading || isPro) {
    return <>{children}</>
  }

  // Testing mode: show greyed out state
  if (TESTING_MODE) {
    return (
      <View style={styles.container}>
        {/* Blurred content underneath */}
        <View style={styles.blurredContent}>{children}</View>

        {/* Greyed out overlay for testing */}
        <View style={styles.testingOverlay}>
          <View style={styles.testingCard}>
            <View style={styles.testingIconContainer}>
              <Ionicons name="construct" size={24} color="#9CA3AF" />
            </View>
            <Text style={styles.testingTitle}>Coming Soon</Text>
            <Text style={styles.testingDescription}>
              {featureName ? `Detailed ${featureName}` : 'Pro features'} will be available soon
            </Text>
          </View>
        </View>
      </View>
    )
  }

  // Production mode: show upgrade prompt
  return (
    <View style={styles.container}>
      {/* Blurred content underneath */}
      <View style={styles.blurredContent}>{children}</View>

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={32} color="#3B82F6" />
          </View>

          <Text style={styles.title}>Pro Feature</Text>
          <Text style={styles.description}>
            Upgrade to Pro to access {featureName || 'detailed analysis'}
          </Text>

          <View style={styles.buttonDisabled}>
            <Text style={styles.buttonTextDisabled}>Upgrade to Pro</Text>
            <Ionicons name="arrow-forward" size={20} color="#9CA3AF" />
          </View>

          <Text style={styles.pricing}>$59.99/year or $5.99/month</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  blurredContent: {
    opacity: 0.3,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 250, 251, 0.95)',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    maxWidth: 320,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pricing: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 12,
  },
  // Testing mode styles - greyed out appearance
  testingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 250, 251, 0.9)',
  },
  testingCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    maxWidth: 280,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  testingIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  testingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  testingDescription: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
  buttonDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    gap: 8,
  },
  buttonTextDisabled: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
})
