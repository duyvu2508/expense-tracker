import { Pressable, StyleSheet, View } from 'react-native'

import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { CaretDownIcon, type Icon } from 'phosphor-react-native'

const SWATCH_SIZE = 8
const CARET_SIZE = 12
const ICON_SIZE = 14
const CHIP_HEIGHT = 34

type ChipProps = {
  label: string
  selected?: boolean
  onPress?: () => void
  /** Small colour square before the label (e.g. a category's colour). */
  swatch?: string
  /** Shows a caret: the chip opens a menu. */
  caret?: boolean
  /** Leading glyph (e.g. a plus for "New"). */
  icon?: Icon
  accessibilityHint?: string
}

/** Compact toggle used for filters and pickers. Selected = soft accent fill. */
export function Chip({
  label,
  selected = false,
  onPress,
  swatch,
  caret = false,
  icon: LeadingIcon,
  accessibilityHint
}: Readonly<ChipProps>) {
  const fg = selected ? Colors.primary : Colors.ink
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={label}
      accessibilityRole='button'
      accessibilityState={{ selected }}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed
      ]}
    >
      {LeadingIcon ? (
        <LeadingIcon color={fg} size={ICON_SIZE} weight='bold' />
      ) : null}
      {swatch ? (
        <View style={[styles.swatch, { backgroundColor: swatch }]} />
      ) : null}
      <Typography
        fontToken='font.body.medium'
        numberOfLines={1}
        style={{ color: fg }}
      >
        {label}
      </Typography>
      {caret ? (
        <CaretDownIcon color={fg} size={CARET_SIZE} weight='bold' />
      ) : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderCurve: 'continuous',
    borderRadius: CHIP_HEIGHT / 2,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: CHIP_HEIGHT,
    paddingHorizontal: 12
  },
  pressed: {
    opacity: 0.7
  },
  selected: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primaryBorder
  },
  swatch: {
    borderRadius: SWATCH_SIZE / 2,
    height: SWATCH_SIZE,
    width: SWATCH_SIZE
  }
})
