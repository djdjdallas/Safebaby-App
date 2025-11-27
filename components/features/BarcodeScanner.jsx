import { useState, useEffect } from 'react'
import { StyleSheet, View, Text, Pressable } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { Colors, FontSizes, FontWeights, BorderRadius, Spacing } from '../../lib/constants'
import Button from '../ui/Button'

/**
 * BarcodeScanner - Camera-based barcode scanning
 * @param {Object} props
 * @param {Function} props.onScan - Callback when barcode is scanned
 */
export default function BarcodeScanner({ onScan }) {
  const [permission, requestPermission] = useCameraPermissions()
  const [scanned, setScanned] = useState(false)
  const [torch, setTorch] = useState(false)

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned) return
    setScanned(true)

    // Haptic feedback
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    // Pass barcode to parent
    onScan({ type, barcode: data })

    // Reset after 2 seconds
    setTimeout(() => setScanned(false), 2000)
  }

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    )
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Ionicons name="camera-outline" size={64} color={Colors.textTertiary} />
        <Text style={styles.message}>
          Camera access is required to scan barcodes
        </Text>
        <Button onPress={requestPermission} style={{ marginTop: Spacing.lg }}>
          Grant Permission
        </Button>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{
          barcodeTypes: ['upc_a', 'upc_e', 'ean13', 'ean8'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      {/* Scan Frame Overlay */}
      <View style={styles.overlay}>
        <View style={styles.scanFrame} />
        <Text style={styles.instructions}>Point at product barcode</Text>
      </View>

      {/* Torch Toggle */}
      <Pressable
        style={styles.torchButton}
        onPress={() => setTorch(!torch)}
      >
        <Ionicons
          name={torch ? 'flash' : 'flash-outline'}
          size={24}
          color={Colors.background}
        />
      </Pressable>

      {/* Scanned Indicator */}
      {scanned && (
        <View style={styles.scannedIndicator}>
          <Ionicons name="checkmark-circle" size={48} color={Colors.safetyGreen} />
          <Text style={styles.scannedText}>Scanned!</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 280,
    height: 180,
    borderWidth: 3,
    borderColor: Colors.safetyGreen,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'transparent',
  },
  instructions: {
    marginTop: Spacing.lg,
    color: Colors.background,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
  },
  torchButton: {
    position: 'absolute',
    top: 60,
    right: Spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: Spacing.md,
    borderRadius: 30,
  },
  scannedIndicator: {
    position: 'absolute',
    alignItems: 'center',
  },
  scannedText: {
    color: Colors.background,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    marginTop: Spacing.sm,
  },
  message: {
    color: Colors.background,
    fontSize: FontSizes.base,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
})
