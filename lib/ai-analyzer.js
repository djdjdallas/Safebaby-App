import { supabase } from './supabase'

/**
 * Analyze product photo using Claude Vision API
 * @param {string} imageBase64 - Base64 encoded image
 * @returns {Object} Analysis results
 */
export async function analyzeProductPhoto(imageBase64) {
  try {
    // Call Supabase Edge Function
    const { data, error } = await supabase.functions.invoke('analyze-product', {
      body: { image: imageBase64 },
    })

    if (error) throw error

    return {
      success: true,
      productName: data.productName,
      brand: data.brand,
      estimatedSafety: data.estimatedSafety,
      analysis: data.analysis,
      recommendations: data.recommendations,
      disclaimer:
        'This is an AI-estimated analysis based on product label. For lab-tested results, check our database.',
    }
  } catch (error) {
    console.error('AI Analysis Error:', error)
    return {
      success: false,
      error: 'Unable to analyze product. Please try again or search manually.',
    }
  }
}

/**
 * Convert image URI to base64
 * @param {string} uri - Image URI
 * @returns {Promise<string>} Base64 encoded image
 */
export async function imageUriToBase64(uri) {
  try {
    const response = await fetch(uri)
    const blob = await response.blob()
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error('Error converting image to base64:', error)
    throw error
  }
}
