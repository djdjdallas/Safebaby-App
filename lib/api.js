import { supabase } from './supabase'

/**
 * API helper functions for Supabase operations
 * Updated to match actual database schema
 */

/**
 * Get product by ID with lab results and contaminants
 */
export async function getProduct(productId) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      lab_results (
        id,
        test_date,
        lab_name,
        report_url,
        contaminants (
          contaminant_name,
          amount_detected,
          unit,
          safety_limit,
          exceeds_limit,
          health_impact
        )
      )
    `)
    .eq('id', productId)
    .single()

  if (error) throw error
  return data
}

/**
 * Get product by barcode
 */
export async function getProductByBarcode(barcode) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      lab_results (
        id,
        test_date,
        lab_name,
        report_url,
        contaminants (
          contaminant_name,
          amount_detected,
          unit,
          safety_limit,
          exceeds_limit,
          health_impact
        )
      )
    `)
    .eq('barcode', barcode)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data
}

/**
 * Check AI analyzed products table for barcode
 */
export async function getAIAnalyzedProduct(barcode) {
  const { data, error } = await supabase
    .from('ai_analyzed_products')
    .select('*')
    .eq('barcode', barcode)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data
}

/**
 * Search products by name or brand
 */
export async function searchProducts(query, limit = 20) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%`)
    .order('overall_score', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

/**
 * Get user's recently viewed products
 */
export async function getRecentlyViewed(userId, limit = 50) {
  const { data, error } = await supabase
    .from('recently_viewed')
    .select(`
      viewed_at,
      product:products(*)
    `)
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

/**
 * Log product view
 */
export async function logProductView(userId, productId) {
  const { error } = await supabase
    .from('recently_viewed')
    .upsert(
      {
        user_id: userId,
        product_id: productId,
        viewed_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,product_id',
      }
    )

  if (error) throw error
}

/**
 * Get user's favorites
 */
export async function getUserFavorites(userId) {
  const { data, error } = await supabase
    .from('user_favorites')
    .select(`
      created_at,
      product:products(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * Add product to favorites
 */
export async function addFavorite(userId, productId) {
  const { data, error } = await supabase
    .from('user_favorites')
    .insert({
      user_id: userId,
      product_id: productId,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Remove product from favorites
 */
export async function removeFavorite(userId, productId) {
  const { error } = await supabase
    .from('user_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId)

  if (error) throw error
}

/**
 * Check if product is favorited
 */
export async function isFavorited(userId, productId) {
  const { data, error } = await supabase
    .from('user_favorites')
    .select('user_id')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle()

  if (error) throw error
  return !!data
}

/**
 * Get product recalls
 */
export async function getProductRecalls(productId) {
  const { data, error } = await supabase
    .from('recalls')
    .select('*')
    .eq('product_id', productId)
    .eq('is_active', true)
    .order('recall_date', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * Get user's profile and subscription status
 */
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data
}

/**
 * Check if user has Pro subscription
 */
export async function checkProSubscription(userId) {
  const profile = await getUserProfile(userId)

  if (!profile) return false

  // Check if subscription_tier is 'pro' and not expired
  if (profile.subscription_tier === 'pro') {
    if (!profile.subscription_expires_at) return true // Lifetime
    const expiresAt = new Date(profile.subscription_expires_at)
    return expiresAt > new Date()
  }

  return false
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId, updates) {
  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Get product comparisons
 */
export async function getProductComparison(comparisonId) {
  const { data, error } = await supabase
    .from('product_comparisons')
    .select('*')
    .eq('id', comparisonId)
    .single()

  if (error) throw error
  return data
}

/**
 * Create product comparison
 */
export async function createProductComparison(userId, productIds, name = null) {
  const { data, error } = await supabase
    .from('product_comparisons')
    .insert({
      user_id: userId,
      product_ids: productIds,
      name: name,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Get user's comparisons
 */
export async function getUserComparisons(userId) {
  const { data, error } = await supabase
    .from('product_comparisons')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * Log AI usage
 */
export async function logAIUsage(userId, featureType) {
  const { error } = await supabase
    .from('ai_usage_logs')
    .insert({
      user_id: userId,
      feature_type: featureType,
    })

  if (error) throw error
}

/**
 * Save AI analyzed product
 */
export async function saveAIAnalyzedProduct(productData) {
  const { data, error } = await supabase
    .from('ai_analyzed_products')
    .insert(productData)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Update device push token
 */
export async function updatePushToken(userId, token, platform) {
  const { error } = await supabase
    .from('user_profiles')
    .update({
      notification_push: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  if (error) throw error
}

/**
 * Get recall notifications for user
 */
export async function getRecallNotifications(userId) {
  const { data, error } = await supabase
    .from('recall_notifications')
    .select(`
      *,
      recall:recalls(*)
    `)
    .eq('user_id', userId)
    .order('sent_at', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * Mark recall notification as read
 */
export async function markRecallNotificationRead(notificationId) {
  const { error } = await supabase
    .from('recall_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)

  if (error) throw error
}
