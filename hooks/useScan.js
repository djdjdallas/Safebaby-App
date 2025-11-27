import { useState } from 'react'
import { getProductByBarcode, getAIAnalyzedProduct, logProductView } from '../lib/api'
import { saveScanToHistory, cacheProduct } from '../lib/storage'
import { useAuth } from './useAuth'

/**
 * Hook for barcode scanning and product lookup
 * Updated to match actual database schema
 */
export function useScan() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Look up product by barcode
   */
  const scanBarcode = async (barcode) => {
    setLoading(true)
    setError(null)

    try {
      // First try to find in products table
      let product = await getProductByBarcode(barcode)

      // If not found in products, check AI analyzed products
      if (!product) {
        const aiProduct = await getAIAnalyzedProduct(barcode)

        if (aiProduct) {
          setLoading(false)
          return {
            success: true,
            product: {
              id: aiProduct.id,
              name: aiProduct.product_name,
              brand: aiProduct.brand,
              barcode: aiProduct.barcode,
              image_url: aiProduct.image_url,
              overall_score: aiProduct.overall_score,
              category: 'ai_analyzed',
              isAIAnalyzed: true,
              ...aiProduct,
            },
          }
        }

        setLoading(false)
        return { success: false, notFound: true }
      }

      // Save to local scan history
      await saveScanToHistory({
        id: Date.now().toString(),
        product_id: product.id,
        product,
        scan_type: 'barcode',
        scanned_at: new Date().toISOString(),
      })

      // Cache product for offline access
      await cacheProduct(product)

      // Log product view (replaces user_scans table)
      if (user) {
        await logProductView(user.id, product.id)
      }

      setLoading(false)
      return { success: true, product }
    } catch (err) {
      console.error('Scan error:', err)
      setError(err.message)
      setLoading(false)
      return { success: false, error: err.message }
    }
  }

  /**
   * Search product by ID
   */
  const searchProduct = async (productId) => {
    setLoading(true)
    setError(null)

    try {
      const { data: product, error: queryError } = await supabase
        .from('products')
        .select(`
          *,
          lab_results (
            id,
            test_date,
            lab_name,
            contaminants (*)
          )
        `)
        .eq('id', productId)
        .single()

      if (queryError) throw queryError

      // Save to scan history
      await saveScanToHistory({
        id: Date.now().toString(),
        product_id: product.id,
        product,
        scan_type: 'search',
        scanned_at: new Date().toISOString(),
      })

      // Cache product
      await cacheProduct(product)

      // Log product view
      if (user) {
        await logProductView(user.id, product.id)
      }

      setLoading(false)
      return { success: true, product }
    } catch (err) {
      console.error('Search error:', err)
      setError(err.message)
      setLoading(false)
      return { success: false, error: err.message }
    }
  }

  return {
    scanBarcode,
    searchProduct,
    loading,
    error,
  }
}
