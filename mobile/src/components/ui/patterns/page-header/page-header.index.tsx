import { StyleSheet } from 'react-native'

import { Block } from '@components/ui/primitives/block/block.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { CONTENT_MAX_WIDTH, useResponsive } from 'shared/hooks/use-responsive'

type PageHeaderProps = {
  title: string
  /** Small uppercase line above the title (e.g. today's date). */
  eyebrow?: string
  right?: React.ReactNode
}

/** Large left-aligned title for tab screens; respects the safe area and content column. */
export function PageHeader({
  title,
  eyebrow,
  right
}: Readonly<PageHeaderProps>) {
  const { sidePadding } = useResponsive()
  return (
    <Block
      inset='top'
      padding={{
        bottom: 12,
        // Same edge as the screen's content, so the title lines up with it.
        horizontal: sidePadding(CONTENT_MAX_WIDTH),
        top: 16
      }}
    >
      <Row align='flex-end' between={true} gap={12}>
        <Block flex={true} gap='space.050'>
          {eyebrow ? (
            <Typography
              color='textMuted'
              fontToken='font.body.small.bold'
              numberOfLines={1}
              style={styles.eyebrow}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography
            accessibilityRole='header'
            color='textPrimary'
            fontToken='font.heading.xxlarge'
            numberOfLines={1}
            style={styles.title}
          >
            {title}
          </Typography>
        </Block>
        {right}
      </Row>
    </Block>
  )
}

const styles = StyleSheet.create({
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  title: {
    letterSpacing: -0.8
  }
})
