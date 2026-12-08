import { Pressable, StyleSheet } from 'react-native'

import { Typography } from '@components/ui/primitives/typography/typo.index'
import type { CommonTextProps } from '@components/ui/primitives/typography/typo.type'

type TextLinkProps = {
  children: string
  onPress: () => void
  color?: CommonTextProps['color']
  fontToken?: CommonTextProps['fontToken']
  accessibilityHint?: string
}

/**
 * Tappable text. `Typography` renders the raw native text component, which ignores
 * `onPress`, so links must be wrapped in a Pressable (with a comfortable hit area).
 */
export function TextLink({
  children,
  onPress,
  color = 'primary',
  fontToken = 'font.body.bold',
  accessibilityHint
}: Readonly<TextLinkProps>) {
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={children}
      accessibilityRole='link'
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Typography color={color} fontToken={fontToken}>
        {children}
      </Typography>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.6
  }
})
