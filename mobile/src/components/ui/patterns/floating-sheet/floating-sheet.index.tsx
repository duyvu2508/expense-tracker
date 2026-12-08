import { useEffect, useRef } from 'react'
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native'

import { TrueSheet } from '@lodev09/react-native-true-sheet'
import { Colors } from '@theme/colors'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FORM_MAX_WIDTH } from 'shared/hooks/use-responsive'

/** Gap between the floating card and the screen edges. */
const EDGE_GAP = 10
const CARD_RADIUS = 28
/**
 * Tall sheets reach the screen's rounded corners, so on iOS their radius follows the
 * device's (≈55pt) minus the gap, the way the system's own floating sheets do.
 */
const IOS_SCREEN_CARD_RADIUS = 44
const SCREEN_CARD_RADIUS =
  Platform.OS === 'ios' ? IOS_SCREEN_CARD_RADIUS : CARD_RADIUS
const GRABBER_WIDTH = 36
const GRABBER_HEIGHT = 5
const IOS_FLOATING_SHEETS = 26

/** iOS 26 already draws short, content-sized sheets as a card inset from every edge. */
const nativeFloating =
  Platform.OS === 'ios' &&
  Number.parseInt(String(Platform.Version), 10) >= IOS_FLOATING_SHEETS

/**
 * Space under the card. On iOS the card may cover the home indicator, as the system's
 * own floating sheets do, so the gap matches the sides. Android's navigation bar can
 * hold buttons, so there the card stays above it.
 */
export function sheetBottomGap(bottomInset: number): number {
  return Platform.OS === 'ios' ? EDGE_GAP : bottomInset + EDGE_GAP
}

type FloatingSheetProps = {
  visible: boolean
  /** Called once the sheet has finished closing (swipe, backdrop tap or `visible=false`). */
  onClose: () => void
  children: React.ReactNode
  /**
   * `content` (default): as tall as its content, for menus.
   * `screen`: fills the screen below the status bar, for forms. Put a ScrollView in
   * it; the form keeps focused fields above the keyboard itself (see `SheetFooter`).
   */
  size?: 'content' | 'screen'
  /** When false the sheet can't be swiped or tapped away (e.g. unsaved changes). */
  dismissible?: boolean
}

/**
 * A TrueSheet that floats with the same gap from all four screen edges.
 * Menus on iOS 26 use the system's floating sheet; everywhere else (and for
 * full-height forms, which iOS keeps edge-to-edge) the native sheet is transparent
 * and we draw the card ourselves.
 */
export function FloatingSheet({
  visible,
  onClose,
  children,
  size = 'content',
  dismissible = true
}: Readonly<FloatingSheetProps>) {
  const sheetRef = useRef<TrueSheet>(null)
  const isPresented = useRef(false)
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()

  useEffect(() => {
    const sheet = sheetRef.current
    if (visible && !isPresented.current) {
      isPresented.current = true
      sheet?.present().catch(() => {
        isPresented.current = false
      })
    } else if (!visible && isPresented.current) {
      sheet?.dismiss().catch(() => undefined)
    }
  }, [visible])

  const handleDismissed = () => {
    isPresented.current = false
    onClose()
  }

  const isScreen = size === 'screen'

  if (nativeFloating && !isScreen) {
    return (
      <TrueSheet
        backgroundColor={Colors.surface}
        detents={['auto']}
        dismissible={dismissible}
        grabber={false}
        maxContentWidth={FORM_MAX_WIDTH}
        onDidDismiss={handleDismissed}
        ref={sheetRef}
      >
        <View style={styles.nativeContent}>{children}</View>
      </TrueSheet>
    )
  }

  const gap = sheetBottomGap(insets.bottom)

  return (
    <TrueSheet
      backgroundColor={Colors.transparent}
      cornerRadius={0}
      detents={['auto']}
      dismissible={dismissible}
      elevation={0}
      grabber={false}
      insetAdjustment='never'
      maxContentWidth={FORM_MAX_WIDTH}
      onDidDismiss={handleDismissed}
      ref={sheetRef}
      // Pins the form's ScrollView to the sheet. Without it, on iOS 26, taps above the
      // ScrollView (the header's close button) never reach React Native.
      scrollable={isScreen}
    >
      <View
        style={[
          styles.card,
          isScreen
            ? [
                styles.screenCard,
                { height: height - insets.top - EDGE_GAP - gap }
              ]
            : styles.contentCard,
          { marginBottom: gap }
        ]}
      >
        {isScreen ? <View style={styles.grabber} /> : null}
        {children}
      </View>
    </TrueSheet>
  )
}

const styles = StyleSheet.create({
  card: {
    borderCurve: 'continuous',
    borderRadius: CARD_RADIUS,
    boxShadow: '0 12px 32px rgba(26, 26, 23, 0.18)',
    marginHorizontal: EDGE_GAP,
    overflow: 'hidden'
  },
  contentCard: {
    backgroundColor: Colors.surface,
    paddingVertical: 12
  },
  grabber: {
    alignSelf: 'center',
    backgroundColor: Colors.borderStrong,
    borderRadius: GRABBER_HEIGHT / 2,
    height: GRABBER_HEIGHT,
    marginBottom: 6,
    marginTop: 8,
    width: GRABBER_WIDTH
  },
  nativeContent: {
    paddingBottom: 8,
    paddingTop: 16
  },
  screenCard: {
    backgroundColor: Colors.background,
    borderRadius: SCREEN_CARD_RADIUS
  }
})
