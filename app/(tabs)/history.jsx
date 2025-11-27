import { useState, useEffect, useContext } from 'react'
import { View, Text, FlatList, StyleSheet, Pressable, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import SafeAreaWrapper from '../../components/layout/SafeAreaWrapper'
import ProductCard from '../../components/features/ProductCard'
import EmptyState from '../../components/ui/EmptyState'
import Button from '../../components/ui/Button'
import { ScanHistoryContext } from '../../contexts/ScanHistoryContext'

/**
 * Scan history screen
 */
export default function HistoryScreen() {
  const router = useRouter()
  const { history, clearHistory } = useContext(ScanHistoryContext)

  const handleClearAll = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all scan history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => clearHistory(),
        },
      ]
    )
  }

  const groupByDate = (scans) => {
    const groups = {}
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)

    scans.forEach((scan) => {
      const scanDate = new Date(scan.scanned_at)
      scanDate.setHours(0, 0, 0, 0)

      let label
      if (scanDate.getTime() === today.getTime()) {
        label = 'Today'
      } else if (scanDate.getTime() === yesterday.getTime()) {
        label = 'Yesterday'
      } else if (scanDate >= weekAgo) {
        label = 'This Week'
      } else {
        label = 'Older'
      }

      if (!groups[label]) {
        groups[label] = []
      }
      groups[label].push(scan)
    })

    return groups
  }

  const groupedHistory = groupByDate(history)
  const sections = Object.keys(groupedHistory).map((label) => ({
    title: label,
    data: groupedHistory[label],
  }))

  if (history.length === 0) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <Text style={styles.title}>Scan History</Text>
          <EmptyState
            icon="time-outline"
            title="No scan history"
            description="Your scanned products will appear here"
            action={{
              label: 'Scan Product',
              onPress: () => router.push('/(tabs)'),
            }}
          />
        </View>
      </SafeAreaWrapper>
    )
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Scan History</Text>
          {history.length > 0 && (
            <Button onPress={handleClearAll} variant="ghost" size="small">
              Clear All
            </Button>
          )}
        </View>

        {/* Grouped List */}
        <FlatList
          data={sections}
          keyExtractor={(item) => item.title}
          renderItem={({ item }) => (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{item.title}</Text>
              {item.data.map((scan) => (
                <ProductCard
                  key={scan.id}
                  product={scan.product}
                  onPress={() => {
                    // Navigate to AI analysis screen for AI analyzed products
                    if (scan.product?.isAIAnalyzed || scan.scan_type === 'ai_analysis') {
                      router.push({
                        pathname: '/(product)/ai-analysis',
                        params: {
                          productName: scan.product?.name || 'Unknown Product',
                          brand: scan.product?.brand || 'Unknown Brand',
                          estimatedSafety: scan.product?.overall_score?.toString() || '50',
                          analysis: scan.product?.analysis || '',
                          recommendations: scan.product?.recommendations || '',
                          imageUri: scan.product?.image_url || '',
                        },
                      })
                    } else {
                      router.push(`/(product)/${scan.product.id}`)
                    }
                  }}
                  showDate
                  date={scan.scanned_at}
                  isAIAnalyzed={scan.product?.isAIAnalyzed || scan.scan_type === 'ai_analysis'}
                />
              ))}
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      </View>
    </SafeAreaWrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  list: {
    paddingHorizontal: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
})
