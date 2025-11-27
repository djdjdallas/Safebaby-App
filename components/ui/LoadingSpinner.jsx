import { View, ActivityIndicator, Text, StyleSheet } from 'react-native'
import { Colors, FontSizes, FontWeights, Spacing } from '../../lib/constants'

/**
 * LoadingSpinner component - Centered loading indicator
 * @param {Object} props
 * @param {string} props.message - Optional loading message
 * @param {string} props.size - 'small' | 'large'
 */
export default function LoadingSpinner({ message, size = 'large' }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={Colors.trustBlue} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  message: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    textAlign: 'center',
    fontWeight: FontWeights.medium,
  },
})
