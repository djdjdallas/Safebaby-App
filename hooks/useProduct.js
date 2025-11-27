import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { cacheProduct, getCachedProduct } from '../lib/storage'

/**
 * useProduct hook - Fetch product by ID or UPC
 * @param {string} id - Product ID or UPC code
 * @param {string} type - 'id' | 'upc'
 */
export function useProduct(id, type = 'id') {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }

    fetchProduct()
  }, [id, type])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      setError(null)

      // Try to get from cache first
      if (type === 'id') {
        const cached = await getCachedProduct(id)
        if (cached) {
          setProduct(cached)
          setLoading(false)
          // Continue to fetch fresh data in background
        }
      }

      // Build query
      let query = supabase
        .from('products')
        .select('*')

      if (type === 'upc') {
        query = query.eq('upc', id)
      } else {
        query = query.eq('id', id)
      }

      const { data, error: fetchError } = await query.single()

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          // Not found
          setProduct(null)
          setError({ message: 'Product not found', code: 'NOT_FOUND' })
        } else {
          throw fetchError
        }
      } else {
        setProduct(data)
        // Cache the product
        await cacheProduct(data)
      }
    } catch (err) {
      console.error('Error fetching product:', err)
      setError({ message: err.message, code: 'ERROR' })
    } finally {
      setLoading(false)
    }
  }

  return { product, loading, error, refetch: fetchProduct }
}

/**
 * useProductByUPC hook - Fetch product by UPC code
 * @param {string} upc - UPC code
 */
export function useProductByUPC(upc) {
  return useProduct(upc, 'upc')
}
