import { FDA_LIMITS, CONTAMINANT_WEIGHTS, Colors } from './constants'

/**
 * Convert contaminants array from database to object format
 * @param {Array} contaminantsArray - Array of contaminant objects from lab_results
 * @returns {Object} Object with lead_ppb, arsenic_ppb, cadmium_ppb, mercury_ppb
 */
export function parseContaminants(contaminantsArray) {
  if (!contaminantsArray || contaminantsArray.length === 0) {
    return {
      lead_ppb: 0,
      arsenic_ppb: 0,
      cadmium_ppb: 0,
      mercury_ppb: 0,
    }
  }

  const result = {
    lead_ppb: 0,
    arsenic_ppb: 0,
    cadmium_ppb: 0,
    mercury_ppb: 0,
  }

  contaminantsArray.forEach((contaminant) => {
    const name = contaminant.contaminant_name.toLowerCase()
    const amount = parseFloat(contaminant.amount_detected) || 0

    if (name === 'lead') result.lead_ppb = amount
    else if (name === 'arsenic') result.arsenic_ppb = amount
    else if (name === 'cadmium') result.cadmium_ppb = amount
    else if (name === 'mercury') result.mercury_ppb = amount
  })

  return result
}

/**
 * Get contaminants from product's lab results
 * @param {Object} product - Product object with lab_results
 * @returns {Object} Contaminants object
 */
export function getProductContaminants(product) {
  if (!product || !product.lab_results || product.lab_results.length === 0) {
    return {
      lead_ppb: 0,
      arsenic_ppb: 0,
      cadmium_ppb: 0,
      mercury_ppb: 0,
    }
  }

  // Get most recent lab result
  const latestResult = product.lab_results[0]

  if (!latestResult.contaminants) {
    return {
      lead_ppb: 0,
      arsenic_ppb: 0,
      cadmium_ppb: 0,
      mercury_ppb: 0,
    }
  }

  return parseContaminants(latestResult.contaminants)
}

/**
 * Calculate safety score from contaminant levels
 * @param {Object} contaminants - Object with lead_ppb, arsenic_ppb, cadmium_ppb, mercury_ppb
 * @returns {number} Safety score (0-100)
 */
export function calculateSafetyScore(contaminants) {
  const { lead_ppb = 0, arsenic_ppb = 0, cadmium_ppb = 0, mercury_ppb = 0 } = contaminants

  // Calculate percentage of FDA limit for each metal
  const leadPct = (lead_ppb / FDA_LIMITS.lead) * CONTAMINANT_WEIGHTS.lead
  const arsenicPct = (arsenic_ppb / FDA_LIMITS.arsenic) * CONTAMINANT_WEIGHTS.arsenic
  const cadmiumPct = (cadmium_ppb / FDA_LIMITS.cadmium) * CONTAMINANT_WEIGHTS.cadmium
  const mercuryPct = (mercury_ppb / FDA_LIMITS.mercury) * CONTAMINANT_WEIGHTS.mercury

  // Average weighted percentage
  const avgPct = (leadPct + arsenicPct + cadmiumPct + mercuryPct) / 4

  // Convert to 0-100 score (inverse of percentage)
  // 0% of limit = 100 score, 100% of limit = 50 score, >100% = <50 score
  const score = Math.max(0, Math.min(100, 100 - avgPct * 50))

  return Math.round(score)
}

/**
 * Get safety label based on score
 * @param {number} score - Safety score (0-100)
 * @returns {string} Safety label
 */
export function getSafetyLabel(score) {
  if (score >= 80) return 'Safe'
  if (score >= 50) return 'Caution'
  return 'Avoid'
}

/**
 * Get color for safety score
 * @param {number} score - Safety score (0-100)
 * @returns {string} Hex color code
 */
export function getSafetyColor(score) {
  if (score >= 80) return Colors.safetyGreen
  if (score >= 50) return Colors.cautionAmber
  return Colors.alertRed
}

/**
 * Get recommendation text based on score
 * @param {number} score - Safety score (0-100)
 * @returns {string} Recommendation text
 */
export function getRecommendation(score) {
  if (score >= 80) return 'Safe for daily use'
  if (score >= 50) return 'Use sparingly'
  return 'Consider safer alternatives'
}

/**
 * Get color for individual contaminant level
 * @param {number} ppb - Contaminant level in ppb
 * @param {string} contaminant - Type of contaminant (lead, arsenic, cadmium, mercury)
 * @returns {string} Hex color code
 */
export function getContaminantColor(ppb, contaminant) {
  const limit = FDA_LIMITS[contaminant]
  if (!limit) return Colors.textSecondary

  const percentage = (ppb / limit) * 100

  if (percentage <= 50) return Colors.safetyGreen
  if (percentage <= 100) return Colors.cautionAmber
  return Colors.alertRed
}

/**
 * Get percentage of FDA limit
 * @param {number} ppb - Contaminant level in ppb
 * @param {string} contaminant - Type of contaminant
 * @returns {number} Percentage (0-100+)
 */
export function getContaminantPercentage(ppb, contaminant) {
  const limit = FDA_LIMITS[contaminant]
  if (!limit) return 0

  return Math.min(100, (ppb / limit) * 100)
}
