import { View, Text, StyleSheet } from 'react-native'
import { Colors, BorderRadius, Spacing, FontSizes, FontWeights } from '../../lib/constants'

/**
 * Badge component - Small colored label
 * @param {Object} props
 * @param {string} props.label - Badge text
 * @param {string} props.variant - 'safe' | 'caution' | 'alert' | 'info' | 'neutral'
 * @param {string} props.size - 'small' | 'medium'
 * @param {Object} props.style - Additional styles
 */
export default function Badge({ label, variant = 'neutral', size = 'medium', style }) {
  return (
    <View style={[styles.badge, styles[variant], styles[size], style]}>
      <Text style={[styles.text, styles[`${variant}Text`], styles[`${size}Text`]]}>
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  safe: {
    backgroundColor: `${Colors.safetyGreen}15`,
  },
  caution: {
    backgroundColor: `${Colors.cautionAmber}15`,
  },
  alert: {
    backgroundColor: `${Colors.alertRed}15`,
  },
  info: {
    backgroundColor: `${Colors.trustBlue}15`,
  },
  neutral: {
    backgroundColor: Colors.surface,
  },
  text: {
    fontWeight: FontWeights.semibold,
  },
  safeText: {
    color: Colors.safetyGreen,
  },
  cautionText: {
    color: Colors.cautionAmber,
  },
  alertText: {
    color: Colors.alertRed,
  },
  infoText: {
    color: Colors.trustBlue,
  },
  neutralText: {
    color: Colors.textSecondary,
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  medium: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  smallText: {
    fontSize: FontSizes.xs,
  },
  mediumText: {
    fontSize: FontSizes.sm,
  },
})
