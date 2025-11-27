import { createContext, useContext, useState, useEffect } from 'react'
import { getUserProfile, checkProSubscription } from '../lib/api'
import { useAuth } from './AuthContext'

export const SubscriptionContext = createContext({})

/**
 * SubscriptionProvider - Manages Pro subscription status
 * Updated to use user_profiles table
 */
export function SubscriptionProvider({ children }) {
  const { user } = useAuth()
  const [isPro, setIsPro] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setIsPro(false)
      setProfile(null)
      setLoading(false)
      return
    }

    checkSubscription()
  }, [user])

  /**
   * Check if user has active Pro subscription
   */
  const checkSubscription = async () => {
    if (!user) {
      setIsPro(false)
      setProfile(null)
      setLoading(false)
      return
    }

    try {
      // Get user profile from user_profiles table
      const userProfile = await getUserProfile(user.id)

      if (!userProfile) {
        setIsPro(false)
        setProfile(null)
        setLoading(false)
        return
      }

      // Check if user has Pro subscription
      const hasPro = await checkProSubscription(user.id)

      setIsPro(hasPro)
      setProfile(userProfile)
    } catch (err) {
      console.error('Subscription check error:', err)
      setIsPro(false)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  const value = {
    isPro,
    profile,
    subscription: profile, // For backward compatibility
    loading,
    refreshSubscription: checkSubscription,
  }

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

/**
 * useSubscription hook - Access subscription context
 */
export const useSubscription = () => {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider')
  }
  return context
}
