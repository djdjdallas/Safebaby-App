import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { APP_CONFIG } from '../lib/constants'

/**
 * useProductSearch hook - Search products with debouncing
 * @param {string} query - Search query
 */
export function useProductSearch(query) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Don't search if query too short
    if (!query || query.length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    const searchProducts = async () => {
      setLoading(true)
      setError(null)

      try {
        const { data, error: searchError } = await supabase
          .from('products')
          .select(
            `
            id,
            name,
            brand,
            image_url,
            overall_score,
            category,
            description,
            barcode
          `
          )
          .or(`name.ilike.%${query}%,brand.ilike.%${query}%`)
          .order('overall_score', { ascending: false })
          .limit(20)

        if (searchError) throw searchError

        setResults(data || [])
      } catch (err) {
        console.error('Search error:', err)
        setError(err.message)
        setResults([])
      } finally {
        setLoading(false)
      }
    }

    // Debounce search
    const timeoutId = setTimeout(searchProducts, APP_CONFIG.SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timeoutId)
  }, [query])

  return { results, loading, error }
}
