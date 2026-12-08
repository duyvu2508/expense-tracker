import { StyleSheet } from 'react-native'

import { Block } from '@components/ui/primitives/block/block.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { ReceiptIcon } from 'phosphor-react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  FORM_MAX_WIDTH,
  SCREEN_PADDING,
  useResponsive
} from 'shared/hooks/use-responsive'

const MARK_SIZE = 32
const MARK_ICON_SIZE = 18
const BOTTOM_OFFSET = 24
const TOP_SPACE = 32

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}

/** Wordmark, a big left-aligned title and the form, on plain paper (phone, tablet, landscape). */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer
}: Readonly<AuthLayoutProps>) {
  const insets = useSafeAreaInsets()
  const { isLandscape, isTablet } = useResponsive()
  const centred = isTablet || !isLandscape

  return (
    <KeyboardAwareScrollView
      bottomOffset={BOTTOM_OFFSET}
      contentContainerStyle={[
        styles.content,
        {
          justifyContent: centred ? 'center' : 'flex-start',
          paddingBottom: insets.bottom + BOTTOM_OFFSET,
          paddingTop: insets.top + TOP_SPACE
        }
      ]}
      keyboardShouldPersistTaps='handled'
      style={styles.scroll}
    >
      <Block gap='space.400' style={styles.column}>
        <Row align='center' gap={10}>
          <Block
            align='center'
            justify='center'
            radius={9}
            size={MARK_SIZE}
            style={{ backgroundColor: Colors.primary }}
          >
            <ReceiptIcon
              color={Colors.white}
              size={MARK_ICON_SIZE}
              weight='fill'
            />
          </Block>
          <Typography color='textPrimary' fontToken='font.heading.small'>
            Expense Tracker
          </Typography>
        </Row>

        <Block gap='space.100'>
          <Typography
            accessibilityRole='header'
            color='textPrimary'
            fontToken='font.heading.xxlarge'
            style={styles.title}
          >
            {title}
          </Typography>
          <Typography color='textSecondary' fontToken='font.body.large'>
            {subtitle}
          </Typography>
        </Block>

        <Block gap='space.200'>{children}</Block>

        {footer}
      </Block>
    </KeyboardAwareScrollView>
  )
}

const styles = StyleSheet.create({
  column: {
    alignSelf: 'center',
    maxWidth: FORM_MAX_WIDTH,
    width: '100%'
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SCREEN_PADDING
  },
  scroll: {
    backgroundColor: Colors.background,
    flex: 1
  },
  title: {
    letterSpacing: -0.8
  }
})
