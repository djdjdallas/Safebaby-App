import { View, Text, Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

/**
 * Dismissible alert banner for product recalls
 */
export default function RecallAlert({ recall, onDismiss }) {
  if (!recall) return null

  const severityColors = {
    low: '#F59E0B',
    medium: '#EF4444',
    high: '#DC2626',
  }

  const severityColor = severityColors[recall.severity] || '#EF4444'

  return (
    <View style={[styles.container, { backgroundColor: `${severityColor}15` }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: severityColor }]}>
          <Ionicons name="warning" size={20} color="#FFFFFF" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Product Recall</Text>
          <Text style={styles.reason} numberOfLines={2}>
            {recall.recall_reason}
          </Text>
          <Text style={styles.date}>
            Recalled on {new Date(recall.recall_date).toLocaleDateString()}
          </Text>
        </View>

        {onDismiss && (
          <Pressable onPress={onDismiss} hitSlop={8}>
            <Ionicons name="close" size={20} color="#6B7280" />
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 24,
    marginVertical: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  reason: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#6B7280',
  },
})
