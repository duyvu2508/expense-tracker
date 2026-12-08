import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import { WarningCircleIcon } from 'phosphor-react-native'

const ICON_SIZE = 18

/** Form-level error (e.g. wrong credentials, server unreachable). */
export function FormError({ message }: Readonly<{ message?: string | null }>) {
  if (!message) {
    return null
  }
  return (
    <Row
      accessibilityLiveRegion='polite'
      accessibilityRole='alert'
      align='center'
      gap={10}
      padding={{ horizontal: 14, vertical: 12 }}
      radius={12}
      style={{ backgroundColor: Colors.dangerSoft }}
    >
      <WarningCircleIcon color={Colors.danger} size={ICON_SIZE} weight='bold' />
      <Typography color='danger' flexShrink={true} fontToken='font.body.medium'>
        {message}
      </Typography>
    </Row>
  )
}
