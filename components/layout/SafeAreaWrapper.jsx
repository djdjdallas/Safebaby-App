import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/**
 * Wrapper component for safe area handling
 * Ensures content respects device notches and home indicators
 */
export default function SafeAreaWrapper({ children, style }) {
  return (
    <SafeAreaView style={[styles.container, style]}>
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
})
