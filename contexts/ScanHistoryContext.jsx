import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { getRecentlyViewed } from '../lib/api'
import {
  getScanHistory,
  saveScanToHistory,
  clearScanHistory as clearHistoryStorage,
  deleteScan as removeScan,
} from '../lib/storage'

export const ScanHistoryContext = createContext({})

/**
 * ScanHistoryProvider - Manages scan history state
 * Uses local AsyncStorage + syncs with recently_viewed table for logged-in users
 */
export function ScanHistoryProvider({ children }) {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  // Load scan history on mount
  useEffect(() => {
    loadHistory()
  }, [user])

  /**
   * Load scan history from local storage and server
   */
  const loadHistory = async () => {
    try {
      setLoading(true)

      // Always load local history
      const localHistory = await getScanHistory()

      // If user is logged in, also fetch from recently_viewed
      if (user) {
        try {
          const recentlyViewed = await getRecentlyViewed(user.id, 50)

          // Merge local and server history
          const mergedHistory = [...localHistory]

          recentlyViewed.forEach((viewed) => {
            // Add if not already in local history
            if (!mergedHistory.find((scan) => scan.product_id === viewed.product.id)) {
              mergedHistory.push({
                id: viewed.product.id,
                product_id: viewed.product.id,
                product: viewed.product,
                scan_type: 'viewed',
                scanned_at: viewed.viewed_at,
              })
            }
          })

          // Sort by date
          mergedHistory.sort(
            (a, b) => new Date(b.scanned_at) - new Date(a.scanned_at)
          )

          setHistory(mergedHistory)
        } catch (err) {
          console.error('Error loading server history:', err)
          setHistory(localHistory)
        }
      } else {
        setHistory(localHistory)
      }
    } catch (error) {
      console.error('Error loading scan history:', error)
      setHistory([])
    } finally {
      setLoading(false)
    }
  }

  /**
   * Add a scan to history
   */
  const addScan = async (scan) => {
    try {
      await saveScanToHistory(scan)
      await loadHistory() // Reload to get updated history
    } catch (error) {
      console.error('Error adding scan:', error)
      throw error
    }
  }

  /**
   * Delete a scan from history
   */
  const deleteScan = async (scanId) => {
    try {
      await removeScan(scanId)
      await loadHistory() // Reload to get updated history
    } catch (error) {
      console.error('Error deleting scan:', error)
      throw error
    }
  }

  /**
   * Clear all scan history
   */
  const clearHistory = async () => {
    try {
      await clearHistoryStorage()
      setHistory([])
    } catch (error) {
      console.error('Error clearing history:', error)
      throw error
    }
  }

  const value = {
    history,
    scans: history, // Backward compatibility
    loading,
    addScan,
    deleteScan,
    clearHistory,
    refreshHistory: loadHistory,
  }

  return (
    <ScanHistoryContext.Provider value={value}>
      {children}
    </ScanHistoryContext.Provider>
  )
}

/**
 * useScanHistory hook - Access scan history context
 */
export const useScanHistory = () => {
  const context = useContext(ScanHistoryContext)
  if (!context) {
    throw new Error('useScanHistory must be used within ScanHistoryProvider')
  }
  return context
}
