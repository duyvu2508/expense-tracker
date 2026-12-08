import { StyleSheet } from 'react-native'

import { IconButton } from '@components/ui/patterns/icon-button/icon-button.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { XIcon } from 'phosphor-react-native'
import { SCREEN_PADDING } from 'shared/hooks/use-responsive'

const CLOSE_SIZE = 32

type ModalHeaderProps = {
  title: string
  onClose: () => void
  right?: React.ReactNode
}

/** Header for screens shown in a form sheet: title on the left, close on the right. */
export function ModalHeader({
  title,
  onClose,
  right
}: Readonly<ModalHeaderProps>) {
  return (
    <Block
      padding={{ bottom: 12, horizontal: SCREEN_PADDING, top: 4 }}
      style={styles.container}
    >
      <Row align='center' gap={12}>
        <Typography
          accessibilityRole='header'
          color='textPrimary'
          flex={true}
          fontToken='font.heading.large'
          numberOfLines={1}
          style={styles.title}
        >
          {title}
        </Typography>
        {right}
        <IconButton
          accessibilityLabel='Close'
          icon={XIcon}
          onPress={onClose}
          size={CLOSE_SIZE}
          variant='soft'
        />
      </Row>
    </Block>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background
  },
  title: {
    letterSpacing: -0.4
  }
})
