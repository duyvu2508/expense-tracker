import { Children, Fragment } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'

import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { Colors } from '@theme/colors'

export const GROUP_RADIUS = 16
/** Horizontal padding inside a group's rows; section titles line up with it. */
export const GROUP_ROW_PADDING = 14

/**
 * Rounded corners for a row drawn as part of a group, for lists that render rows one
 * by one (FlashList) and so can't wrap them in `InsetGroup`.
 */
export function groupRowStyle(first: boolean, last: boolean): ViewStyle {
  return {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: last ? GROUP_RADIUS : 0,
    borderBottomRightRadius: last ? GROUP_RADIUS : 0,
    borderCurve: 'continuous',
    borderTopLeftRadius: first ? GROUP_RADIUS : 0,
    borderTopRightRadius: first ? GROUP_RADIUS : 0,
    overflow: 'hidden'
  }
}

/** Hairline between two rows of a group, starting where the row's text starts. */
export function GroupSeparator({
  inset = GROUP_ROW_PADDING
}: {
  inset?: number
}) {
  return (
    <View style={styles.separatorTrack}>
      <View style={[styles.separator, { marginLeft: inset }]} />
    </View>
  )
}

/** Small uppercase title above a group, with an optional value on the right. */
export function GroupTitle({
  title,
  trailing
}: Readonly<{ title: string; trailing?: string }>) {
  return (
    <Row align='center' between={true} style={styles.title}>
      <Typography
        accessibilityRole='header'
        color='textMuted'
        fontToken='font.body.small.bold'
        style={styles.titleText}
      >
        {title}
      </Typography>
      {trailing ? (
        <Typography color='textMuted' fontToken='font.body.small.medium'>
          {trailing}
        </Typography>
      ) : null}
    </Row>
  )
}

type InsetGroupProps = {
  children: React.ReactNode
  title?: string
  /** Shown at the right of the title, e.g. a count. */
  trailing?: string
  /** Where separators start, from the group's left edge. */
  separatorInset?: number
}

/**
 * iOS-style inset grouped section: a rounded surface on the page background, rows
 * divided by inset hairlines.
 */
export function InsetGroup({
  children,
  title,
  trailing,
  separatorInset
}: Readonly<InsetGroupProps>) {
  const rows = Children.toArray(children)
  return (
    <View>
      {title ? <GroupTitle title={title} trailing={trailing} /> : null}
      <View style={styles.card}>
        {rows.map((row, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows keep their order; the key only pairs a row with its separator.
          <Fragment key={index}>
            {index > 0 ? <GroupSeparator inset={separatorInset} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderCurve: 'continuous',
    borderRadius: GROUP_RADIUS,
    overflow: 'hidden'
  },
  separator: {
    backgroundColor: Colors.border,
    height: StyleSheet.hairlineWidth
  },
  separatorTrack: {
    backgroundColor: Colors.surface
  },
  title: {
    paddingBottom: 8,
    paddingHorizontal: GROUP_ROW_PADDING
  },
  titleText: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  }
})
