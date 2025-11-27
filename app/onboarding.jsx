import { useState } from 'react'
import { View, Text, StyleSheet, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import SafeAreaWrapper from '../components/layout/SafeAreaWrapper'
import Button from '../components/ui/Button'
import { registerForPushNotifications } from '../lib/notifications'
import { useAuth } from '../hooks/useAuth'

/**
 * Onboarding flow (3 screens)
 */
export default function OnboardingScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const [step, setStep] = useState(0)

  const screens = [
    {
      icon: 'shield-checkmark',
      title: 'Know What\'s in Baby Food',
      description: 'Scan products to check for heavy metals like lead, arsenic, cadmium, and mercury',
      color: '#10B981',
    },
    {
      icon: 'flask',
      title: 'Lab-Tested Data',
      description: '500+ baby food products tested by independent labs for accurate safety scores',
      color: '#3B82F6',
    },
    {
      icon: 'heart',
      title: 'Stay Informed',
      description: 'Get instant alerts when your favorite products are recalled or retested',
      color: '#EF4444',
    },
  ]

  const currentScreen = screens[step]

  const handleNext = () => {
    if (step < screens.length - 1) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    // Request notification permission
    if (user) {
      await registerForPushNotifications(user.id)
    }

    // Navigate to main app
    router.replace('/(tabs)')
  }

  const handleSkip = () => {
    router.replace('/(tabs)')
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Skip Button */}
        <Pressable onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>

        {/* Content */}
        <View style={styles.content}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${currentScreen.color}15` },
            ]}
          >
            <Ionicons
              name={currentScreen.icon}
              size={64}
              color={currentScreen.color}
            />
          </View>

          <Text style={styles.title}>{currentScreen.title}</Text>
          <Text style={styles.description}>{currentScreen.description}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Page Indicators */}
          <View style={styles.indicators}>
            {screens.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  {
                    backgroundColor: index === step ? '#3B82F6' : '#E5E7EB',
                    width: index === step ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>

          {/* Next/Get Started Button */}
          <Button
            onPress={handleNext}
            variant="primary"
            size="large"
          >
            {step === screens.length - 1 ? 'Get Started' : 'Next'}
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
  skipButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  skipText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 128,
    height: 128,
    borderRadius: 64,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
  },
  indicator: {
    height: 8,
    borderRadius: 4,
  },
})
