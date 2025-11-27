import { useState, useEffect } from 'react'
import { registerForPushNotifications, addNotificationListener } from '../lib/notifications'
import { useAuth } from './useAuth'

/**
 * Hook for push notification setup and handling
 */
export function useNotifications() {
  const { user } = useAuth()
  const [token, setToken] = useState(null)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    // Register for push notifications when user logs in
    if (user) {
      registerForPushNotifications(user.id).then((pushToken) => {
        setToken(pushToken)
      })
    }

    // Listen for notifications
    const removeListener = addNotificationListener((response) => {
      setNotification(response.notification)
    })

    return () => {
      if (removeListener) removeListener()
    }
  }, [user])

  return {
    token,
    notification,
  }
}
