import { Stack } from 'expo-router'

/**
 * Product group layout
 */
export default function ProductLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="[id]" />
      <Stack.Screen name="compare" />
      <Stack.Screen name="ai-analysis" />
    </Stack>
  )
}
