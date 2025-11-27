import { useContext } from 'react'
import { SubscriptionContext } from '../contexts/SubscriptionContext'

/**
 * Hook to access subscription context
 * Check if user has Pro features
 */
export function useSubscription() {
  const context = useContext(SubscriptionContext)

  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider')
  }

  return context
}
