import { Pressable, StyleSheet } from 'react-native'

import { Colors } from '@theme/colors'
import type { Icon, IconWeight } from 'phosphor-react-native'

const DEFAULT_SIZE = 40
const ICON_RATIO = 0.5

type IconButtonProps = {
  icon: Icon
  accessibilityLabel: string
  onPress: () => void
  /** `soft`: round, tinted, no border (e.g. a sheet's close button). */
  variant?: 'primary' | 'outline' | 'plain' | 'soft'
  size?: number
  weight?: IconWeight
  color?: string
  disabled?: boolean
}

const VARIANTS = {
  outline: { bg: Colors.surface, border: Colors.border, fg: Colors.ink },
  plain: { bg: Colors.transparent, border: Colors.transparent, fg: Colors.ink },
  primary: { bg: Colors.primary, border: Colors.primary, fg: Colors.white },
  soft: {
    bg: Colors.surfaceSunken,
    border: Colors.transparent,
    fg: Colors.textSecondary
  }
} as const

/** Square-ish icon-only button with a 40pt touch target and an accessibility label. */
export function IconButton({
  icon: IconComponent,
  accessibilityLabel,
  onPress,
  variant = 'outline',
  size = DEFAULT_SIZE,
  weight = 'bold',
  color,
  disabled
}: Readonly<IconButtonProps>) {
  const { bg, border, fg } = VARIANTS[variant]
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole='button'
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          height: size,
          width: size
        },
        variant === 'soft' && { borderRadius: size / 2 },
        pressed && styles.pressed,
        disabled && styles.disabled
      ]}
    >
      <IconComponent
        color={color ?? fg}
        size={size * ICON_RATIO}
        weight={weight}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderCurve: 'continuous',
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center'
  },
  disabled: {
    opacity: 0.4
  },
  pressed: {
    opacity: 0.6
  }
})
