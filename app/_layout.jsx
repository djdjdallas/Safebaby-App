import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider } from '../contexts/AuthContext'
import { SubscriptionProvider } from '../contexts/SubscriptionContext'
import { ScanHistoryProvider } from '../contexts/ScanHistoryContext'

/**
 * Root layout - Wraps entire app with providers
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <ScanHistoryProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(product)" options={{ headerShown: false }} />
            <Stack.Screen
              name="onboarding"
              options={{
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="upgrade"
              options={{
                presentation: 'modal',
                headerShown: true,
                title: 'Upgrade to Pro',
              }}
            />
          </Stack>
        </ScanHistoryProvider>
      </SubscriptionProvider>
    </AuthProvider>
  )
}
