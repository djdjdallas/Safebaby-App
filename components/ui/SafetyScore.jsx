import { View, Text, StyleSheet } from 'react-native'
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../lib/constants'
import { getSafetyLabel, getSafetyColor, getRecommendation } from '../../lib/safety-calculator'
import Badge from './Badge'

/**
 * SafetyScore component - Large circular badge showing product safety
 * @param {Object} props
 * @param {number} props.score - Safety score (0-100)
 * @param {string} props.size - 'small' | 'large'
 * @param {boolean} props.showRecommendation - Show recommendation text
 */
export default function SafetyScore({ score, size = 'large', showRecommendation = true }) {
  const label = getSafetyLabel(score)
  const color = getSafetyColor(score)
  const recommendation = getRecommendation(score)

  const containerSize = size === 'large' ? 140 : 80
  const scoreSize = size === 'large' ? FontSizes['3xl'] : FontSizes.xl
  const borderWidth = size === 'large' ? 6 : 4

  const variantMap = {
    Safe: 'safe',
    Caution: 'caution',
    Avoid: 'alert',
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.circle,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
            borderWidth,
            borderColor: color,
          },
        ]}
      >
        <Text style={[styles.score, { fontSize: scoreSize, color }]}>{score}</Text>
        <Badge label={label} variant={variantMap[label]} size="small" />
      </View>
      {showRecommendation && size === 'large' && (
        <Text style={styles.recommendation}>{recommendation}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  score: {
    fontWeight: FontWeights.bold,
    marginBottom: Spacing.xs,
  },
  recommendation: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    textAlign: 'center',
    fontWeight: FontWeights.medium,
  },
})
