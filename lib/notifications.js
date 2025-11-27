import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { supabase } from './supabase'
import Constants from 'expo-constants'

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

/**
 * Check if we're running on a physical device
 */
function isPhysicalDevice() {
  return Constants.isDevice
}

/**
 * Register device for push notifications
 * @param {string} userId - User ID
 * @returns {Promise<string|null>} Push token or null
 */
export async function registerForPushNotifications(userId) {
  if (!isPhysicalDevice()) {
    console.log('Push notifications require a physical device')
    return null
  }

  try {
    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    // Request permissions if not granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }

    if (finalStatus !== 'granted') {
      console.log('Push notification permission not granted')
      return null
    }

    // Get Expo push token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    })
    const token = tokenData.data

    // Save token to Supabase
    if (userId && token) {
      await supabase.from('user_push_tokens').upsert(
        {
          user_id: userId,
          token: token,
          platform: Platform.OS,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,platform' }
      )
    }

    return token
  } catch (error) {
    console.error('Error registering for push notifications:', error)
    return null
  }
}

/**
 * Add notification received listener
 * @param {Function} callback - Callback function
 * @returns {Function} Cleanup function
 */
export function addNotificationReceivedListener(callback) {
  const subscription = Notifications.addNotificationReceivedListener(callback)
  return () => subscription.remove()
}

/**
 * Add notification response listener (when user taps notification)
 * @param {Function} callback - Callback function
 * @returns {Function} Cleanup function
 */
export function addNotificationResponseListener(callback) {
  const subscription = Notifications.addNotificationResponseReceivedListener(callback)
  return () => subscription.remove()
}

/**
 * Schedule a test notification
 */
export async function scheduleTestNotification() {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Product Recall Alert',
        body: 'One of your favorited products has been recalled',
        data: { productId: 'test-123', type: 'recall' },
      },
      trigger: { seconds: 2 },
    })
  } catch (error) {
    console.error('Error scheduling test notification:', error)
  }
}

/**
 * Clear all notifications
 */
export async function clearAllNotifications() {
  try {
    await Notifications.dismissAllNotificationsAsync()
  } catch (error) {
    console.error('Error clearing notifications:', error)
  }
}

/**
 * Get notification permissions status
 * @returns {Promise<Object>} Permissions status
 */
export async function getNotificationPermissions() {
  try {
    const permissions = await Notifications.getPermissionsAsync()
    return permissions
  } catch (error) {
    console.error('Error getting notification permissions:', error)
    return { status: 'undetermined' }
  }
}
