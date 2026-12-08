import { StyleSheet, View } from 'react-native'

import { sheetBottomGap } from '@components/ui/patterns/floating-sheet/floating-sheet.index'
import { Colors } from '@theme/colors'
import { KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SCREEN_PADDING } from 'shared/hooks/use-responsive'

const PADDING_TOP = 12
const PADDING_BOTTOM = 16
const BUTTON_HEIGHT = 52
/**
 * Breathing room between a focused field and the top of the footer. The scroll
 * measures the text input itself, inside the field's padded border, so this covers both.
 */
const FIELD_CLEARANCE = 28
/** iOS may raise the sheet, and the footer with it, by this much (see below). */
const SHEET_RAISE = 10
/** Covers the form below the footer when it rides higher than the keyboard's top. */
const UNDERLAY_HEIGHT = 48
/** Room a scroll view must leave above the keyboard so a focused field stays visible. */
export const SHEET_FOOTER_SPACE =
  PADDING_TOP + BUTTON_HEIGHT + PADDING_BOTTOM + SHEET_RAISE + FIELD_CLEARANCE

/**
 * Actions pinned to the bottom of a form sheet, so "Save" is always in reach.
 * While the keyboard is up it rides on top of it.
 *
 * The card ends `sheetBottomGap` above the screen bottom, so the footer travels the
 * keyboard's height minus that gap. iOS may also slide the whole sheet up a little
 * while the keyboard is up (only when the sheet has room to grow; one stacked on
 * another doesn't), which leaves the footer a few points above the keyboard: its
 * background reaches down to cover that instead of letting the form show through.
 */
export function SheetFooter({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const insets = useSafeAreaInsets()
  return (
    <KeyboardStickyView
      offset={{ closed: 0, opened: sheetBottomGap(insets.bottom) }}
      style={styles.footer}
    >
      <View pointerEvents='none' style={styles.underlay} />
      {children}
    </KeyboardStickyView>
  )
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderTopColor: Colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 10,
    paddingBottom: PADDING_BOTTOM,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: PADDING_TOP
  },
  underlay: {
    backgroundColor: Colors.background,
    height: UNDERLAY_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
    top: '100%'
  }
})
