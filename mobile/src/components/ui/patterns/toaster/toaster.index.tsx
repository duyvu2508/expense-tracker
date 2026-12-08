import { Pressable, StyleSheet } from 'react-native'

import { Block } from '@components/ui/primitives/block/block.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import {
  CheckIcon,
  type Icon,
  InfoIcon,
  WarningCircleIcon
} from 'phosphor-react-native'
import Animated, {
  FadeInUp,
  FadeOutUp,
  LinearTransition
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { dismissToast, type ToastType, useToasts } from 'store/use-toast.store'

const TOAST_MAX_WIDTH = 480
const TOAST_ICON_SIZE = 18
const TOP_OFFSET = 8

const TOAST_STYLE: Record<ToastType, { icon: Icon; color: string }> = {
  error: { color: '#f0a99f', icon: WarningCircleIcon },
  info: { color: Colors.background, icon: InfoIcon },
  success: { color: '#9fd3b5', icon: CheckIcon }
}

/** Ink-coloured toasts from `use-toast.store`; mounted once at the app root. */
export function Toaster() {
  const toasts = useToasts()
  const insets = useSafeAreaInsets()

  if (toasts.length === 0) {
    return null
  }

  return (
    <Block
      align='center'
      left={0}
      pointerEvents='box-none'
      position='absolute'
      right={0}
      style={{ gap: 8, paddingHorizontal: 16, top: insets.top + TOP_OFFSET }}
    >
      {toasts.map((toast) => {
        const { icon: IconComponent, color } = TOAST_STYLE[toast.type]
        return (
          <Animated.View
            entering={FadeInUp}
            exiting={FadeOutUp}
            key={toast.id}
            layout={LinearTransition}
            style={styles.wrapper}
          >
            <Pressable
              accessibilityLiveRegion='polite'
              accessibilityRole='alert'
              onPress={() => dismissToast(toast.id)}
              style={styles.toast}
            >
              <IconComponent
                color={color}
                size={TOAST_ICON_SIZE}
                weight='bold'
              />
              <Typography
                flexShrink={true}
                fontToken='font.body.medium'
                style={{ color: Colors.background }}
              >
                {toast.message}
              </Typography>
            </Pressable>
          </Animated.View>
        )
      })}
    </Block>
  )
}

const styles = StyleSheet.create({
  toast: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Colors.ink,
    borderCurve: 'continuous',
    borderRadius: 14,
    boxShadow: '0 8px 24px rgba(26, 26, 23, 0.18)',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  wrapper: {
    maxWidth: TOAST_MAX_WIDTH
  }
})
