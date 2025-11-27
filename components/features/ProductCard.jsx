import { View, Text, Image, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../lib/constants'
import { useRouter } from 'expo-router'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import SafetyScore from '../ui/SafetyScore'
import { getSafetyLabel } from '../../lib/safety-calculator'

/**
 * ProductCard - List item showing product with safety info
 * @param {Object} props
 * @param {Object} props.product - Product data
 * @param {Function} props.onPress - Custom press handler (optional)
 * @param {boolean} props.showDate - Show scan date
 * @param {string} props.date - Scan date string
 * @param {boolean} props.isAIAnalyzed - Is AI analyzed product
 */
export default function ProductCard({ product, onPress, showDate, date, isAIAnalyzed }) {
  const router = useRouter()

  const handlePress = () => {
    if (onPress) {
      onPress()
    } else {
      router.push(`/(product)/${product.id}`)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const d = new Date(dateString)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const safetyLabel = getSafetyLabel(product?.overall_score || 0)
  const variantMap = {
    Safe: 'safe',
    Caution: 'caution',
    Avoid: 'alert',
  }

  if (!product) return null

  return (
    <Card onPress={handlePress} style={styles.card}>
      <View style={styles.container}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          {product.image_url ? (
            <Image
              source={{ uri: product.image_url }}
              style={styles.image}
              defaultSource={require('../../assets/images/placeholder.png')}
            />
          ) : (
            <View style={[styles.image, styles.placeholderImage]}>
              <Ionicons name="image-outline" size={24} color="#9CA3AF" />
            </View>
          )}
          {isAIAnalyzed && (
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={10} color="#FFFFFF" />
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.info}>
          <Text style={styles.brand} numberOfLines={1}>
            {(product.brand || 'Unknown').toUpperCase()}
          </Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name || 'Unknown Product'}
          </Text>

          {/* Badges */}
          <View style={styles.badges}>
            {isAIAnalyzed && (
              <Badge
                label="AI Analysis"
                variant="neutral"
                size="small"
              />
            )}
            {product.category && !isAIAnalyzed && (
              <Badge
                label={product.category}
                variant="neutral"
                size="small"
              />
            )}
            {showDate && date && (
              <Text style={styles.dateText}>{formatDate(date)}</Text>
            )}
          </View>
        </View>

        {/* Safety Score */}
        <View style={styles.scoreContainer}>
          <SafetyScore
            score={product.overall_score || 0}
            size="small"
            showRecommendation={false}
          />
          {isAIAnalyzed && (
            <Text style={styles.estimateLabel}>Estimate</Text>
          )}
        </View>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  aiBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },
  brand: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  name: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateText: {
    fontSize: FontSizes.xs,
    color: Colors.textTertiary,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  estimateLabel: {
    fontSize: 10,
    color: '#8B5CF6',
    fontWeight: '500',
    marginTop: 2,
  },
})
