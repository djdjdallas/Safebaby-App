import { View, Text, StyleSheet } from 'react-native'
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../lib/constants'
import { getContaminantColor, getContaminantPercentage } from '../../lib/safety-calculator'

/**
 * ContaminantBar - Horizontal bar chart showing contaminant level vs FDA limit
 * @param {Object} props
 * @param {string} props.name - Contaminant name (Lead, Arsenic, etc.)
 * @param {number} props.value - Contaminant level in ppb
 * @param {string} props.type - Contaminant type (lead, arsenic, cadmium, mercury)
 */
export default function ContaminantBar({ name, value, type }) {
  const color = getContaminantColor(value, type)
  const percentage = getContaminantPercentage(value, type)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{name}</Text>
        <Text style={[styles.value, { color }]}>
          {value.toFixed(1)} ppb
        </Text>
      </View>
      <View style={styles.barContainer}>
        <View
          style={[
            styles.barFill,
            {
              width: `${Math.min(percentage, 100)}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
      {percentage > 100 && (
        <Text style={styles.warningText}>Exceeds FDA limit</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
  },
  value: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
  },
  barContainer: {
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BorderRadius.sm,
  },
  warningText: {
    fontSize: FontSizes.xs,
    color: Colors.alertRed,
    marginTop: Spacing.xs,
    fontWeight: FontWeights.medium,
  },
})
