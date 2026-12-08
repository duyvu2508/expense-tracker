import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native'

import {
  GROUP_ROW_PADDING,
  InsetGroup
} from '@components/ui/patterns/inset-group/inset-group.index'
import { PageHeader } from '@components/ui/patterns/page-header/page-header.index'
import { Block } from '@components/ui/primitives/block/block.index'
import { Row } from '@components/ui/primitives/row/row.index'
import { Typography } from '@components/ui/primitives/typography/typo.index'
import { useExpenses } from '@features/expenses/api'
import { DEFAULT_FILTERS } from '@features/expenses/types'
import { Colors } from '@theme/colors'
import { TABULAR_NUMS } from '@theme/fonts'
import dayjs from 'dayjs'
import {
  CalendarBlankIcon,
  HardDrivesIcon,
  type Icon,
  SignOutIcon
} from 'phosphor-react-native'
import { CONTENT_MAX_WIDTH, useResponsive } from 'shared/hooks/use-responsive'
import { API_CONFIG } from 'shared/utils/config'
import { formatCents } from 'shared/utils/money'
import { signOut, useCurrentUser } from 'store/use-auth.store'

const AVATAR_SIZE = 56
const ROW_ICON_SIZE = 20
const ROW_GAP = 12
const SEPARATOR_INSET = GROUP_ROW_PADDING + ROW_ICON_SIZE + ROW_GAP

const THIS_MONTH = { ...DEFAULT_FILTERS, range: 'thisMonth' as const }

function InfoRow({
  icon: RowIcon,
  label,
  value
}: Readonly<{ icon: Icon; label: string; value: string }>) {
  return (
    <Row align='center' gap={ROW_GAP} style={styles.row}>
      <RowIcon color={Colors.textSecondary} size={ROW_ICON_SIZE} />
      <Typography color='textPrimary' flex={true} fontToken='font.body.large'>
        {label}
      </Typography>
      <Typography
        color='textSecondary'
        fontToken='font.body.large'
        numberOfLines={1}
        style={styles.value}
      >
        {value}
      </Typography>
    </Row>
  )
}

function Figure({
  label,
  cents
}: Readonly<{ label: string; cents: number | undefined }>) {
  return (
    <Block flex={true} gap='space.050' style={styles.figure}>
      <Typography
        color='textMuted'
        fontToken='font.body.small.bold'
        style={styles.eyebrow}
      >
        {label}
      </Typography>
      <Typography
        adjustsFontSizeToFit={true}
        color='textPrimary'
        fontToken='font.metric.medium'
        numberOfLines={1}
        style={TABULAR_NUMS}
      >
        {cents === undefined ? '—' : formatCents(cents)}
      </Typography>
    </Block>
  )
}

export function Profile(): React.JSX.Element {
  const user = useCurrentUser()
  const { sidePadding } = useResponsive()
  const thisMonth = useExpenses(THIS_MONTH)
  const allTime = useExpenses(DEFAULT_FILTERS)

  const initials =
    user?.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? '?'

  const confirmSignOut = () =>
    Alert.alert(
      'Sign out?',
      'You will need to sign in again to see your expenses.',
      [
        { style: 'cancel', text: 'Cancel' },
        { onPress: () => signOut(), style: 'destructive', text: 'Sign out' }
      ]
    )

  return (
    <Block backgroundColor='background' flex={true}>
      <PageHeader title='Profile' />
      <ScrollView
        contentContainerStyle={{
          gap: 24,
          paddingBottom: 32,
          paddingHorizontal: sidePadding(CONTENT_MAX_WIDTH),
          paddingTop: 8
        }}
        // iOS: the glass tab bar floats over the content; keep the end reachable above it.
        contentInsetAdjustmentBehavior='automatic'
      >
        <Row align='center' gap={14} style={styles.identity}>
          <Block
            align='center'
            justify='center'
            radius={AVATAR_SIZE / 2}
            size={AVATAR_SIZE}
            style={{ backgroundColor: Colors.primary }}
          >
            <Typography
              fontToken='font.heading.medium'
              style={{ color: Colors.white }}
            >
              {initials}
            </Typography>
          </Block>
          <Block flex={true} gap='space.025'>
            <Typography
              color='textPrimary'
              fontToken='font.heading.medium'
              numberOfLines={1}
            >
              {user?.name}
            </Typography>
            <Typography
              color='textSecondary'
              fontToken='font.body.medium'
              numberOfLines={1}
            >
              {user?.email}
            </Typography>
          </Block>
        </Row>

        <InsetGroup title='Spending'>
          <Row>
            <Figure cents={thisMonth.data?.summary.total} label='This month' />
            <Block style={styles.figureDivider} />
            <Figure cents={allTime.data?.summary.total} label='All time' />
          </Row>
        </InsetGroup>

        <InsetGroup separatorInset={SEPARATOR_INSET} title='Account'>
          <InfoRow
            icon={CalendarBlankIcon}
            label='Member since'
            value={user ? dayjs(user.createdAt).format('D MMM YYYY') : ''}
          />
          {__DEV__ ? (
            <InfoRow
              icon={HardDrivesIcon}
              label='API'
              value={API_CONFIG.baseURL}
            />
          ) : null}
        </InsetGroup>

        <InsetGroup>
          <Pressable
            accessibilityRole='button'
            onPress={confirmSignOut}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Row align='center' gap={ROW_GAP}>
              <SignOutIcon color={Colors.danger} size={ROW_ICON_SIZE} />
              <Typography color='danger' fontToken='font.body.large.medium'>
                Sign out
              </Typography>
            </Row>
          </Pressable>
        </InsetGroup>
      </ScrollView>
    </Block>
  )
}

const styles = StyleSheet.create({
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  figure: {
    padding: GROUP_ROW_PADDING
  },
  figureDivider: {
    backgroundColor: Colors.border,
    marginVertical: GROUP_ROW_PADDING,
    width: StyleSheet.hairlineWidth
  },
  identity: {
    paddingHorizontal: 4
  },
  pressed: {
    backgroundColor: Colors.surfaceSunken
  },
  row: {
    minHeight: 52,
    paddingHorizontal: GROUP_ROW_PADDING,
    paddingVertical: 14
  },
  value: {
    maxWidth: '60%'
  }
})
