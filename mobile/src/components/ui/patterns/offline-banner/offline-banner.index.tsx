import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { useNetInfo } from '@react-native-community/netinfo'
import { Colors } from '@theme/colors'
import { WifiSlashIcon } from 'phosphor-react-native'
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const ICON_SIZE = 14

/** Thin bar pinned to the bottom while the device has no connection. */
export function OfflineBanner() {
  const { isConnected } = useNetInfo()
  const insets = useSafeAreaInsets()

  // `null` means "unknown yet": don't flash the banner on start-up.
  if (isConnected !== false) {
    return null
  }

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      pointerEvents='none'
      style={{ left: 0, position: 'absolute', right: 0, top: insets.top }}
    >
      <Row
        align='center'
        center={true}
        gap={6}
        padding={{ vertical: 6 }}
        style={{ backgroundColor: Colors.ink }}
      >
        <WifiSlashIcon
          color={Colors.background}
          size={ICON_SIZE}
          weight='bold'
        />
        <Typography
          fontToken='font.body.small.medium'
          style={{ color: Colors.background }}
        >
          Offline — changes can't be saved until you reconnect
        </Typography>
      </Row>
    </Animated.View>
  )
}
