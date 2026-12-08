import { Platform, Pressable, StyleSheet, View } from 'react-native'

import { Typography } from '@components/ui/primitives/typography/typo.index'
import DateTimePicker, {
  DateTimePickerAndroid
} from '@react-native-community/datetimepicker'
import { Colors } from '@theme/colors'
import dayjs from 'dayjs'
import { CalendarBlankIcon, CaretDownIcon } from 'phosphor-react-native'
import {
  formatDayLabel,
  formatLongDate,
  fromISODate,
  toISODate
} from 'shared/utils/date'

const ICON_SIZE = 18

/**
 * The words next to the iOS picker, which already shows the full date: "Today" or
 * "Yesterday" when that applies, otherwise just the weekday.
 */
function dayName(value: string): string {
  const daysAgo = dayjs().startOf('day').diff(dayjs(value), 'day')
  return daysAgo <= 1 ? formatDayLabel(value) : dayjs(value).format('dddd')
}

type DateFieldProps = {
  value: string
  onChange: (value: string) => void
  error?: boolean
  accessibilityLabel: string
}

/**
 * Date input that can't produce an invalid or future date: iOS shows the native compact
 * picker inline, Android opens the native dialog. Both are capped at today.
 */
export function DateField({
  value,
  onChange,
  error,
  accessibilityLabel
}: Readonly<DateFieldProps>) {
  const date = fromISODate(value)
  const today = new Date()

  if (Platform.OS === 'ios') {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        style={[styles.field, error && styles.error]}
      >
        <CalendarBlankIcon color={Colors.textMuted} size={ICON_SIZE} />
        <Typography color='textPrimary' flex={true} fontToken='font.body.large'>
          {dayName(value)}
        </Typography>
        <DateTimePicker
          accentColor={Colors.primary}
          display='compact'
          maximumDate={today}
          mode='date'
          onChange={(_, selected) => selected && onChange(toISODate(selected))}
          value={date}
        />
      </View>
    )
  }

  const open = () =>
    DateTimePickerAndroid.open({
      maximumDate: today,
      mode: 'date',
      onChange: (event, selected) => {
        if (event.type === 'set' && selected) {
          onChange(toISODate(selected))
        }
      },
      value: date
    })

  return (
    <Pressable
      accessibilityHint='Opens a calendar'
      accessibilityLabel={`${accessibilityLabel}: ${formatLongDate(value)}`}
      accessibilityRole='button'
      onPress={open}
      style={({ pressed }) => [
        styles.field,
        error && styles.error,
        pressed && styles.pressed
      ]}
    >
      <CalendarBlankIcon color={Colors.textMuted} size={ICON_SIZE} />
      <Typography color='textPrimary' flex={true} fontToken='font.body.large'>
        {formatLongDate(value)}
      </Typography>
      <CaretDownIcon color={Colors.textMuted} size={14} weight='bold' />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  error: {
    borderColor: Colors.danger
  },
  field: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderCurve: 'continuous',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    height: 50,
    paddingLeft: 14,
    paddingRight: 8
  },
  pressed: {
    backgroundColor: Colors.surfaceSunken
  }
})
