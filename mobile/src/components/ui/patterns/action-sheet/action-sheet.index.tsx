import { Pressable, StyleSheet, View } from 'react-native'

import { FloatingSheet } from '@components/ui/patterns/floating-sheet/floating-sheet.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { CheckIcon } from 'phosphor-react-native'

const CHECK_SIZE = 18

export type ActionSheetOption<T extends string> = {
  value: T
  label: string
}

type ActionSheetProps<T extends string> = {
  visible: boolean
  title: string
  options: ActionSheetOption<T>[]
  selected?: T
  onSelect: (value: T) => void
  onClose: () => void
}

/** Single-choice list in a floating sheet (sort order, period…). */
export function ActionSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose
}: Readonly<ActionSheetProps<T>>) {
  return (
    <FloatingSheet onClose={onClose} visible={visible}>
      <Typography
        accessibilityRole='header'
        color='textMuted'
        fontToken='font.body.small.bold'
        padding={{ bottom: 6, horizontal: 24 }}
        style={styles.title}
      >
        {title}
      </Typography>
      {options.map((option, index) => {
        const isSelected = option.value === selected
        return (
          <Pressable
            accessibilityRole='button'
            accessibilityState={{ selected: isSelected }}
            key={option.value}
            onPress={() => {
              onSelect(option.value)
              onClose()
            }}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <View style={[styles.optionInner, index > 0 && styles.separator]}>
              <Typography
                color='textPrimary'
                fontToken={
                  isSelected ? 'font.body.large.bold' : 'font.body.large'
                }
              >
                {option.label}
              </Typography>
              {isSelected ? (
                <CheckIcon
                  color={Colors.primary}
                  size={CHECK_SIZE}
                  weight='bold'
                />
              ) : null}
            </View>
          </Pressable>
        )
      })}
    </FloatingSheet>
  )
}

const styles = StyleSheet.create({
  option: {
    paddingHorizontal: 24
  },
  optionInner: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52
  },
  pressed: {
    backgroundColor: Colors.surfaceSunken
  },
  separator: {
    borderTopColor: Colors.border,
    borderTopWidth: StyleSheet.hairlineWidth
  },
  title: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  }
})
