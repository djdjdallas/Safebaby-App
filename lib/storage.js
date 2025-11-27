import AsyncStorage from '@react-native-async-storage/async-storage'
import { APP_CONFIG } from './constants'

const KEYS = {
  SCAN_HISTORY: '@safebaby:scan_history',
  FAVORITES: '@safebaby:favorites',
  CACHED_PRODUCTS: '@safebaby:cached_products',
  LAST_SYNC: '@safebaby:last_sync',
  ONBOARDING_COMPLETED: '@safebaby:onboarding_completed',
}

// ===== Scan History =====

/**
 * Save a scan to history
 * @param {Object} scan - Scan data (productId, type, timestamp, etc.)
 */
export async function saveScanToHistory(scan) {
  try {
    const history = await getScanHistory()
    const scanWithTimestamp = {
      ...scan,
      timestamp: scan.timestamp || new Date().toISOString(),
    }
    const newHistory = [scanWithTimestamp, ...history].slice(0, APP_CONFIG.MAX_SCAN_HISTORY)
    await AsyncStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(newHistory))
    return newHistory
  } catch (error) {
    console.error('Error saving scan:', error)
    throw error
  }
}

/**
 * Get scan history
 * @returns {Array} Array of scans
 */
export async function getScanHistory() {
  try {
    const data = await AsyncStorage.getItem(KEYS.SCAN_HISTORY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Error getting scan history:', error)
    return []
  }
}

/**
 * Clear all scan history
 */
export async function clearScanHistory() {
  try {
    await AsyncStorage.removeItem(KEYS.SCAN_HISTORY)
  } catch (error) {
    console.error('Error clearing scan history:', error)
    throw error
  }
}

/**
 * Delete a specific scan from history
 * @param {string} scanId - Scan ID or timestamp
 */
export async function deleteScan(scanId) {
  try {
    const history = await getScanHistory()
    const newHistory = history.filter(
      (scan) => scan.id !== scanId && scan.timestamp !== scanId
    )
    await AsyncStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(newHistory))
    return newHistory
  } catch (error) {
    console.error('Error deleting scan:', error)
    throw error
  }
}

// ===== Favorites =====

/**
 * Save a product to favorites
 * @param {string} productId - Product ID
 */
export async function saveFavorite(productId) {
  try {
    const favorites = await getFavorites()
    if (!favorites.includes(productId)) {
      favorites.push(productId)
      await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites))
    }
    return favorites
  } catch (error) {
    console.error('Error saving favorite:', error)
    throw error
  }
}

/**
 * Remove a product from favorites
 * @param {string} productId - Product ID
 */
export async function removeFavorite(productId) {
  try {
    const favorites = await getFavorites()
    const newFavorites = favorites.filter((id) => id !== productId)
    await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(newFavorites))
    return newFavorites
  } catch (error) {
    console.error('Error removing favorite:', error)
    throw error
  }
}

/**
 * Get all favorite product IDs
 * @returns {Array} Array of product IDs
 */
export async function getFavorites() {
  try {
    const data = await AsyncStorage.getItem(KEYS.FAVORITES)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Error getting favorites:', error)
    return []
  }
}

/**
 * Check if a product is favorited
 * @param {string} productId - Product ID
 * @returns {boolean}
 */
export async function isFavorite(productId) {
  try {
    const favorites = await getFavorites()
    return favorites.includes(productId)
  } catch (error) {
    console.error('Error checking favorite:', error)
    return false
  }
}

// ===== Cached Products =====

/**
 * Cache a product for offline access
 * @param {Object} product - Product data
 */
export async function cacheProduct(product) {
  try {
    const cached = await getCachedProducts()
    cached[product.id] = {
      ...product,
      cachedAt: new Date().toISOString(),
    }
    await AsyncStorage.setItem(KEYS.CACHED_PRODUCTS, JSON.stringify(cached))
  } catch (error) {
    console.error('Error caching product:', error)
    throw error
  }
}

/**
 * Get a cached product by ID
 * @param {string} productId - Product ID
 * @returns {Object|null} Product data or null
 */
export async function getCachedProduct(productId) {
  try {
    const cached = await getCachedProducts()
    const product = cached[productId]

    if (!product) return null

    // Check if cache is stale
    const cachedAt = new Date(product.cachedAt)
    const now = new Date()
    const age = now - cachedAt

    if (age > APP_CONFIG.CACHE_DURATION_MS) {
      // Cache is stale, remove it
      delete cached[productId]
      await AsyncStorage.setItem(KEYS.CACHED_PRODUCTS, JSON.stringify(cached))
      return null
    }

    return product
  } catch (error) {
    console.error('Error getting cached product:', error)
    return null
  }
}

/**
 * Get all cached products
 * @returns {Object} Map of product ID to product data
 */
export async function getCachedProducts() {
  try {
    const data = await AsyncStorage.getItem(KEYS.CACHED_PRODUCTS)
    return data ? JSON.parse(data) : {}
  } catch (error) {
    console.error('Error getting cached products:', error)
    return {}
  }
}

/**
 * Clear all cached products
 */
export async function clearCachedProducts() {
  try {
    await AsyncStorage.removeItem(KEYS.CACHED_PRODUCTS)
  } catch (error) {
    console.error('Error clearing cached products:', error)
    throw error
  }
}

// ===== Onboarding =====

/**
 * Mark onboarding as completed
 */
export async function setOnboardingCompleted() {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETED, 'true')
  } catch (error) {
    console.error('Error setting onboarding completed:', error)
    throw error
  }
}

/**
 * Check if onboarding has been completed
 * @returns {boolean}
 */
export async function hasCompletedOnboarding() {
  try {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETED)
    return data === 'true'
  } catch (error) {
    console.error('Error checking onboarding:', error)
    return false
  }
}

// ===== Sync =====

/**
 * Update last sync timestamp
 */
export async function updateLastSync() {
  try {
    await AsyncStorage.setItem(KEYS.LAST_SYNC, new Date().toISOString())
  } catch (error) {
    console.error('Error updating last sync:', error)
    throw error
  }
}

/**
 * Get last sync timestamp
 * @returns {Date|null}
 */
export async function getLastSync() {
  try {
    const data = await AsyncStorage.getItem(KEYS.LAST_SYNC)
    return data ? new Date(data) : null
  } catch (error) {
    console.error('Error getting last sync:', error)
    return null
  }
}

// ===== Utilities =====

/**
 * Clear all app data (for debugging or logout)
 */
export async function clearAllData() {
  try {
    await AsyncStorage.multiRemove([
      KEYS.SCAN_HISTORY,
      KEYS.FAVORITES,
      KEYS.CACHED_PRODUCTS,
      KEYS.LAST_SYNC,
    ])
  } catch (error) {
    console.error('Error clearing all data:', error)
    throw error
  }
}
