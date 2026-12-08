import { Block } from '@components/ui/primitives/block/block.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'
import type { Icon } from 'phosphor-react-native'

const ICON_SIZE = 32

type EmptyViewProps = {
  icon: Icon
  title: string
  description?: string
  action?: React.ReactNode
  tone?: 'neutral' | 'danger'
}

/** Quiet, left-aligned empty / error message with an optional action. */
export function EmptyView({
  icon: IconComponent,
  title,
  description,
  action,
  tone = 'neutral'
}: Readonly<EmptyViewProps>) {
  return (
    <Block gap='space.150' padding={{ vertical: 24 }}>
      <IconComponent
        color={tone === 'danger' ? Colors.danger : Colors.textMuted}
        size={ICON_SIZE}
        weight='duotone'
      />
      <Block gap='space.050'>
        <Typography color='textPrimary' fontToken='font.heading.medium'>
          {title}
        </Typography>
        {description ? (
          <Typography color='textSecondary' fontToken='font.body.large'>
            {description}
          </Typography>
        ) : null}
      </Block>
      {action ? <Block alignSelf='flex-start'>{action}</Block> : null}
    </Block>
  )
}
