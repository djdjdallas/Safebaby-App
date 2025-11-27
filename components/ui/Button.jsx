import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { Colors, ButtonSizes, BorderRadius, FontWeights } from '../../lib/constants'

/**
 * Button component with multiple variants and sizes
 * @param {Object} props
 * @param {Function} props.onPress - Press handler
 * @param {string} props.variant - 'primary' | 'secondary' | 'ghost'
 * @param {string} props.size - 'small' | 'medium' | 'large'
 * @param {boolean} props.loading - Show loading spinner
 * @param {boolean} props.disabled - Disable button
 * @param {string} props.children - Button text
 * @param {Object} props.style - Additional styles
 */
export default function Button({
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  children,
  style,
  ...props
}) {
  const sizeStyles = ButtonSizes[size]
  const isDisabled = disabled || loading

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        {
          height: sizeStyles.height,
          paddingHorizontal: sizeStyles.paddingHorizontal,
        },
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? Colors.background : Colors.trustBlue}
        />
      ) : (
        <Text
          style={[
            styles.text,
            styles[`${variant}Text`],
            { fontSize: sizeStyles.fontSize },
            isDisabled && styles.disabledText,
          ]}
        >
          {children}
        </Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
  },
  primary: {
    backgroundColor: Colors.trustBlue,
  },
  secondary: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  text: {
    fontWeight: FontWeights.semibold,
  },
  primaryText: {
    color: Colors.background,
  },
  secondaryText: {
    color: Colors.textPrimary,
  },
  ghostText: {
    color: Colors.trustBlue,
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
})
