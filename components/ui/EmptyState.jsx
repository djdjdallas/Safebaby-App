import { View, Text, StyleSheet, Image } from 'react-native'
import { Colors, FontSizes, FontWeights, Spacing } from '../../lib/constants'
import Button from './Button'

/**
 * EmptyState component - No data placeholder
 * @param {Object} props
 * @param {string} props.title - Empty state title
 * @param {string} props.description - Empty state description
 * @param {string} props.image - Optional image source
 * @param {string} props.actionLabel - Action button label
 * @param {Function} props.onAction - Action button handler
 */
export default function EmptyState({ title, description, image, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      {image && <Image source={image} style={styles.image} resizeMode="contain" />}
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
      {actionLabel && onAction && (
        <Button onPress={onAction} style={styles.button}>
          {actionLabel}
        </Button>
      )}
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
  image: {
    width: 200,
    height: 200,
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: FontSizes.base * 1.5,
  },
  button: {
    marginTop: Spacing.md,
  },
})
