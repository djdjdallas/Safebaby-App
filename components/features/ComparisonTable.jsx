import { View, Text, ScrollView, StyleSheet } from 'react-native'
import ContaminantBar from '../ui/ContaminantBar'

/**
 * Side-by-side product comparison
 */
export default function ComparisonTable({ products }) {
  if (!products || products.length === 0) return null

  const contaminants = ['Lead', 'Arsenic', 'Cadmium', 'Mercury']

  // Helper to get contaminant value from lab results
  const getContaminantValue = (product, contaminantName) => {
    if (!product?.lab_results?.[0]?.contaminants) return 0
    const contaminant = product.lab_results[0].contaminants.find(
      c => c.contaminant_name === contaminantName
    )
    return contaminant?.amount_detected || 0
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Header Row */}
        <View style={styles.row}>
          <View style={styles.labelColumn}>
            <Text style={styles.headerText}>Contaminant</Text>
          </View>
          {products.map((product) => (
            <View key={product.id} style={styles.productColumn}>
              <Text style={styles.productBrand} numberOfLines={1}>
                {product.brand}
              </Text>
              <Text style={styles.productName} numberOfLines={2}>
                {product.name}
              </Text>
              <View
                style={[
                  styles.scoreBadge,
                  {
                    backgroundColor:
                      product.overall_score >= 80
                        ? '#10B981'
                        : product.overall_score >= 50
                        ? '#F59E0B'
                        : '#EF4444',
                  },
                ]}
              >
                <Text style={styles.scoreText}>{product.overall_score}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Contaminant Rows */}
        {contaminants.map((contaminantName) => (
          <View key={contaminantName} style={styles.row}>
            <View style={styles.labelColumn}>
              <Text style={styles.contaminantLabel}>{contaminantName}</Text>
            </View>
            {products.map((product) => (
              <View key={product.id} style={styles.productColumn}>
                <ContaminantBar
                  name={contaminantName}
                  value={getContaminantValue(product, contaminantName)}
                  showLabel={false}
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  labelColumn: {
    width: 100,
    justifyContent: 'center',
  },
  productColumn: {
    width: 160,
    marginLeft: 16,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  productBrand: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    height: 40,
  },
  scoreBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  scoreText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  contaminantLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
})
