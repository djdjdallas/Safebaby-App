import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import {
  getFavorites as getLocalFavorites,
  saveFavorite as saveLocalFavorite,
  removeFavorite as removeLocalFavorite,
} from '../lib/storage'

/**
 * useFavorites hook - Manage favorite products
 */
export function useFavorites() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState([])
  const [favoriteProducts, setFavoriteProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFavorites()
  }, [user])

  /**
   * Load favorites from local storage and Supabase
   */
  const loadFavorites = async () => {
    try {
      setLoading(true)

      if (user) {
        // Load from Supabase
        const { data, error } = await supabase
          .from('user_favorites')
          .select('product_id, products(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error

        const productIds = data.map((fav) => fav.product_id)
        const products = data.map((fav) => fav.products).filter(Boolean)

        setFavorites(productIds)
        setFavoriteProducts(products)

        // Sync with local storage
        for (const id of productIds) {
          await saveLocalFavorite(id)
        }
      } else {
        // Load from local storage only
        const localFavs = await getLocalFavorites()
        setFavorites(localFavs)

        // Fetch product details for local favorites
        if (localFavs.length > 0) {
          const { data, error } = await supabase
            .from('products')
            .select('*')
            .in('id', localFavs)

          if (!error && data) {
            setFavoriteProducts(data)
          }
        }
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Add a product to favorites
   */
  const addFavorite = async (productId) => {
    try {
      // Add to local storage
      await saveLocalFavorite(productId)

      // Add to Supabase if user is logged in
      if (user) {
        const { error } = await supabase.from('user_favorites').insert({
          user_id: user.id,
          product_id: productId,
        })

        if (error && error.code !== '23505') throw error // Ignore duplicate key errors
      }

      // Reload favorites
      await loadFavorites()
    } catch (error) {
      console.error('Error adding favorite:', error)
      throw error
    }
  }

  /**
   * Remove a product from favorites
   */
  const removeFavorite = async (productId) => {
    try {
      // Remove from local storage
      await removeLocalFavorite(productId)

      // Remove from Supabase if user is logged in
      if (user) {
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId)

        if (error) throw error
      }

      // Reload favorites
      await loadFavorites()
    } catch (error) {
      console.error('Error removing favorite:', error)
      throw error
    }
  }

  /**
   * Check if a product is favorited
   */
  const isFavorite = (productId) => {
    return favorites.includes(productId)
  }

  /**
   * Toggle favorite status
   */
  const toggleFavorite = async (productId) => {
    if (isFavorite(productId)) {
      await removeFavorite(productId)
    } else {
      await addFavorite(productId)
    }
  }

  return {
    favorites,
    favoriteProducts,
    loading,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    refreshFavorites: loadFavorites,
  }
}
