/**
 * SafeBaby Mobile Design System Constants
 * "Calm + Scientific but Clean" - Like a pediatrician's gentle guidance
 */

// Safety Colors (Primary)
export const Colors = {
  // Safety indicators
  safetyGreen: '#10B981',
  cautionAmber: '#F59E0B',
  alertRed: '#EF4444',
  trustBlue: '#3B82F6',

  // Neutrals
  background: '#FFFFFF',
  surface: '#F9FAFB',
  border: '#E5E7EB',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',

  // Functional
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
}

// Typography
export const FontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
}

export const FontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
}

export const LineHeight = 1.5

// Spacing System (4px grid)
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
}

// Border Radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
}

// Shadows
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
}

// Button Sizes
export const ButtonSizes = {
  small: {
    height: 40,
    paddingHorizontal: 16,
    fontSize: FontSizes.sm,
  },
  medium: {
    height: 48,
    paddingHorizontal: 24,
    fontSize: FontSizes.base,
  },
  large: {
    height: 56,
    paddingHorizontal: 32,
    fontSize: FontSizes.lg,
  },
}

// Animation Durations
export const AnimationDurations = {
  quick: 150,
  normal: 300,
  slow: 400,
}

// FDA Action Levels (parts per billion)
export const FDA_LIMITS = {
  lead: 10,
  arsenic: 10,
  cadmium: 5,
  mercury: 2,
}

// Health impact weights (higher = more dangerous)
export const CONTAMINANT_WEIGHTS = {
  lead: 1.2,
  arsenic: 1.0,
  cadmium: 0.9,
  mercury: 1.1,
}

// App-specific constants
export const APP_CONFIG = {
  MAX_SCAN_HISTORY: 50,
  SEARCH_DEBOUNCE_MS: 300,
  API_TIMEOUT_MS: 10000,
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000, // 24 hours
}
