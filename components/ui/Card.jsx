import { View, StyleSheet, Pressable } from 'react-native'
import { Colors, BorderRadius, Spacing, Shadows } from '../../lib/constants'

/**
 * Card component - Container with shadow and rounded corners
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {Function} props.onPress - Optional press handler (makes card pressable)
 * @param {Object} props.style - Additional styles
 * @param {string} props.shadow - 'sm' | 'md' | 'lg'
 */
export default function Card({ children, onPress, style, shadow = 'md', ...props }) {
  const Container = onPress ? Pressable : View
  const shadowStyle = Shadows[shadow]

  return (
    <Container
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        shadowStyle,
        pressed && onPress && styles.pressed,
        style,
      ]}
      {...props}
    >
      {children}
    </Container>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
})
