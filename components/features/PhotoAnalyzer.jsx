import { useState } from 'react'
import { View, Text, Pressable, Image, StyleSheet, ActivityIndicator, ScrollView } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { readAsStringAsync, EncodingType } from 'expo-file-system/legacy'
import { Ionicons } from '@expo/vector-icons'
import { analyzeProductPhoto } from '../../lib/ai-analyzer'

/**
 * Component for capturing/selecting product photo and analyzing with AI
 * Modern, polished design
 */
export default function PhotoAnalyzer({ onAnalysisComplete, onBack }) {
  const [image, setImage] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState(null)

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync()

      if (!permission.granted) {
        setError('Camera permission is required')
        return
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri)
        setError(null)
      }
    } catch (err) {
      console.error('Camera error:', err)
      setError('Unable to take photo. Please try again.')
    }
  }

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permission.granted) {
        setError('Photo library permission is required')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri)
        setError(null)
      }
    } catch (err) {
      console.error('Image picker error:', err)
      setError('Unable to select photo. Please try again.')
    }
  }

  const analyzeImage = async () => {
    if (!image) return

    setAnalyzing(true)
    setError(null)

    try {
      const base64 = await readAsStringAsync(image, {
        encoding: EncodingType.Base64,
      })

      if (!base64) {
        throw new Error('Failed to read image file')
      }

      const result = await analyzeProductPhoto(base64)

      if (result.success) {
        onAnalysisComplete?.(result, image)
      } else {
        setError(result.error || 'Analysis failed')
      }
    } catch (err) {
      console.error('Analysis error:', err)
      setError(
        err.message || 'Unable to analyze photo. Please try selecting a different image.'
      )
    } finally {
      setAnalyzing(false)
    }
  }

  // Analyzing state - full screen loader
  if (analyzing) {
    return (
      <View style={styles.analyzingContainer}>
        <View style={styles.analyzingContent}>
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#8B5CF6" />
          </View>
          <Text style={styles.analyzingTitle}>Analyzing Product...</Text>
          <Text style={styles.analyzingSubtitle}>
            Our AI is checking ingredients and safety information
          </Text>

          <View style={styles.analyzingSteps}>
            <View style={styles.stepItem}>
              <View style={[styles.stepIcon, styles.stepComplete]}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
              <Text style={styles.stepText}>Reading label</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={[styles.stepIcon, styles.stepActive]}>
                <ActivityIndicator size="small" color="#FFFFFF" />
              </View>
              <Text style={styles.stepText}>Analyzing ingredients</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={[styles.stepIcon, styles.stepPending]}>
                <Ionicons name="time" size={14} color="#9CA3AF" />
              </View>
              <Text style={[styles.stepText, styles.stepTextPending]}>Calculating safety score</Text>
            </View>
          </View>
        </View>

        {image && (
          <Image source={{ uri: image }} style={styles.analyzingImage} blurRadius={10} />
        )}
      </View>
    )
  }

  // Image preview state
  if (image) {
    return (
      <View style={styles.previewContainer}>
        <View style={styles.previewHeader}>
          <Pressable style={styles.backButton} onPress={() => setImage(null)}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.previewTitle}>Review Photo</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.imageWrapper}>
          <Image source={{ uri: image }} style={styles.previewImage} resizeMode="cover" />
          <View style={styles.imageOverlay}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>
        </View>

        <View style={styles.previewInfo}>
          <Ionicons name="information-circle" size={20} color="#6B7280" />
          <Text style={styles.previewInfoText}>
            Make sure the product label and ingredients are clearly visible
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.previewActions}>
          <Pressable style={styles.retakeButton} onPress={() => setImage(null)}>
            <Ionicons name="refresh" size={20} color="#374151" />
            <Text style={styles.retakeText}>Retake</Text>
          </Pressable>

          <Pressable style={styles.analyzeButton} onPress={analyzeImage}>
            <View style={styles.analyzeGradient}>
              <Ionicons name="sparkles" size={20} color="#FFFFFF" />
              <Text style={styles.analyzeText}>Analyze with AI</Text>
            </View>
          </Pressable>
        </View>
      </View>
    )
  }

  // Default capture state
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroGradient}>
            <View style={styles.heroIconContainer}>
              <View style={styles.heroIconOuter}>
                <View style={styles.heroIconInner}>
                  <Ionicons name="sparkles" size={32} color="#8B5CF6" />
                </View>
              </View>
            </View>

            <Text style={styles.heroTitle}>AI-Powered Analysis</Text>
            <Text style={styles.heroSubtitle}>
              Take a photo of any baby food label and get instant safety insights
            </Text>
          </View>
        </View>

        {/* Capture Options */}
        <View style={styles.captureSection}>
          <Text style={styles.captureLabel}>Choose an option</Text>

          <View style={styles.captureButtons}>
            <Pressable style={styles.captureButton} onPress={takePhoto}>
              <View style={styles.captureIconContainer}>
                <Ionicons name="camera" size={28} color="#8B5CF6" />
              </View>
              <Text style={styles.captureButtonTitle}>Take Photo</Text>
              <Text style={styles.captureButtonSubtitle}>Use your camera</Text>
            </Pressable>

            <Pressable style={styles.captureButton} onPress={pickImage}>
              <View style={styles.captureIconContainer}>
                <Ionicons name="images" size={28} color="#8B5CF6" />
              </View>
              <Text style={styles.captureButtonTitle}>Gallery</Text>
              <Text style={styles.captureButtonSubtitle}>Choose existing</Text>
            </Pressable>
          </View>
        </View>

        {/* Features List */}
        <View style={styles.featuresSection}>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="flash" size={16} color="#F59E0B" />
            </View>
            <Text style={styles.featureText}>Instant ingredient analysis</Text>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="shield-checkmark" size={16} color="#10B981" />
            </View>
            <Text style={styles.featureText}>Safety score estimation</Text>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="alert-circle" size={16} color="#EF4444" />
            </View>
            <Text style={styles.featureText}>Harmful substance detection</Text>
          </View>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={16} color="#9CA3AF" />
          <Text style={styles.disclaimerText}>
            AI analysis provides estimates. For verified lab results, search our database.
          </Text>
        </View>

        {/* Back Button */}
        <Pressable style={styles.backToScannerButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={20} color="#374151" />
          <Text style={styles.backToScannerText}>Back to Scanner</Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  // Hero Section
  heroSection: {
    marginBottom: 24,
  },
  heroGradient: {
    paddingTop: 32,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
  },
  heroIconContainer: {
    marginBottom: 16,
  },
  heroIconOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroIconInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  // Capture Section
  captureSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  captureLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  captureButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  captureButton: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  captureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  captureButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  captureButtonSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  // Features Section
  featuresSection: {
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
  },
  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 24,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#EF4444',
  },
  // Disclaimer
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 24,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    marginBottom: 16,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  // Back Button
  backToScannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginBottom: 24,
  },
  backToScannerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  // Preview State
  previewContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  imageWrapper: {
    flex: 1,
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: '80%',
    height: '60%',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#8B5CF6',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  previewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
  },
  previewInfoText: {
    flex: 1,
    fontSize: 13,
    color: '#6B7280',
  },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
  },
  retakeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  analyzeButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  analyzeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#8B5CF6',
    borderRadius: 14,
  },
  analyzeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Analyzing State
  analyzingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
  },
  analyzingContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
    zIndex: 1,
  },
  loaderContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  analyzingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  analyzingSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  analyzingSteps: {
    gap: 16,
    width: '100%',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepComplete: {
    backgroundColor: '#10B981',
  },
  stepActive: {
    backgroundColor: '#8B5CF6',
  },
  stepPending: {
    backgroundColor: '#E5E7EB',
  },
  stepText: {
    fontSize: 15,
    color: '#374151',
  },
  stepTextPending: {
    color: '#9CA3AF',
  },
})
