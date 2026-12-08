import { TrueSheet } from '@lodev09/react-native-true-sheet'

const COMPACT_SHEET_HEIGHT = 0.2
const HALF_SHEET_HEIGHT = 0.5
const OPTIONS_SHEET_DETENTS = [COMPACT_SHEET_HEIGHT, HALF_SHEET_HEIGHT, 1]

export function OptionsSheet() {
  return (
    <TrueSheet
      backgroundBlur='light'
      backgroundColor='#F4F6FA'
      blurOptions={{
        intensity: 80,
        interaction: false
      }}
      detents={OPTIONS_SHEET_DETENTS}
      grabber={true}
      name='options'
    />
  )
}
