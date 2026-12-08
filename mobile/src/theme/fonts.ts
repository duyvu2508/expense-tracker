import { Platform, type TextStyle } from 'react-native'

import { getSize } from 'shared/utils/helper'

/**
 * DM Sans, loaded at start-up with `expo-font` (see `App.tsx`). Fonts loaded at
 * runtime are registered under the same family name on iOS and Android.
 */
const embeddedFonts = {
  DMSans_400Regular: { android: 'DMSans_400Regular', ios: 'DMSans_400Regular' },
  DMSans_500Medium: { android: 'DMSans_500Medium', ios: 'DMSans_500Medium' },
  DMSans_600SemiBold: {
    android: 'DMSans_600SemiBold',
    ios: 'DMSans_600SemiBold'
  },
  DMSans_700Bold: { android: 'DMSans_700Bold', ios: 'DMSans_700Bold' }
} as const

/** Lining, fixed-width digits so amounts line up in columns. */
export const TABULAR_NUMS = { fontVariant: ['tabular-nums' as const] }

const FONT_SIZE = {
  v12: 12,
  v14: 14,
  v16: 16,
  v20: 20,
  v24: 24,
  v28: 28,
  v32: 32,
  v40: 40
} as const

export type EmbeddedFontKey = keyof typeof embeddedFonts

export const getEmbeddedFontFamily = (font: EmbeddedFontKey): string => {
  const { ios, android } = embeddedFonts[font]
  return Platform.select({ android, default: android, ios }) ?? android
}

type FontTokenStyle = Pick<
  TextStyle,
  'fontFamily' | 'fontSize' | 'lineHeight' | 'fontWeight'
>

/**
 * Atlassian-style typography tokens.
 * See: https://atlassian.design/foundations/typography/
 */
export const fontTokens = {
  //#region BODY
  'font.body': {
    fontFamily: getEmbeddedFontFamily('DMSans_400Regular'),
    fontSize: getSize.m(FONT_SIZE.v14)
    // lineHeight: 20
  },
  'font.body.bold': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v14)
    // lineHeight: 20
  },
  'font.body.large': {
    fontFamily: getEmbeddedFontFamily('DMSans_400Regular'),
    fontSize: getSize.m(FONT_SIZE.v16)
    // lineHeight: 24
  },
  'font.body.large.bold': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v16)
    // lineHeight: 24
  },
  'font.body.large.medium': {
    fontFamily: getEmbeddedFontFamily('DMSans_500Medium'),
    fontSize: getSize.m(FONT_SIZE.v16)
    // lineHeight: 24
  },
  'font.body.medium': {
    fontFamily: getEmbeddedFontFamily('DMSans_500Medium'),
    fontSize: getSize.m(FONT_SIZE.v14)
    // lineHeight: 20
  },
  'font.body.small': {
    fontFamily: getEmbeddedFontFamily('DMSans_400Regular'),
    fontSize: getSize.m(FONT_SIZE.v12)
    // lineHeight: 16
  },
  'font.body.small.bold': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v12)
    // lineHeight: 16
  },
  'font.body.small.medium': {
    fontFamily: getEmbeddedFontFamily('DMSans_500Medium'),
    fontSize: getSize.m(FONT_SIZE.v12)
    // lineHeight: 16
  },
  //#endregion BODY

  //#region CODE
  'font.code': {
    fontFamily: getEmbeddedFontFamily('DMSans_600SemiBold'),
    fontSize: getSize.m(FONT_SIZE.v14)
    // lineHeight: 20
  },
  //#endregion CODE

  //#region HEADING
  'font.heading.large': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v24)
    // lineHeight: 28
  },
  'font.heading.medium': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v20)
    // lineHeight: 24
  },
  'font.heading.small': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v16)
    // lineHeight: 20
  },
  'font.heading.xlarge': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v28)
    // lineHeight: 32
  },
  'font.heading.xsmall': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v14)
    // lineHeight: 20
  },
  'font.heading.xxlarge': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v32)
    // lineHeight: 36
  },
  'font.heading.xxsmall': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v12)
    // lineHeight: 16
  },
  'font.metric.large': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v28)
    // lineHeight: 32
  },
  'font.metric.medium': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v24)
    // lineHeight: 28
  },
  'font.metric.small': {
    fontFamily: getEmbeddedFontFamily('DMSans_700Bold'),
    fontSize: getSize.m(FONT_SIZE.v16)
    // lineHeight: 20
  },
  //#endregion HEADING

  //#region METRIC
  'font.metric.xlarge': {
    fontFamily: getEmbeddedFontFamily('DMSans_600SemiBold'),
    fontSize: getSize.m(FONT_SIZE.v40)
  }
  //#endregion METRIC
} as const satisfies Record<string, FontTokenStyle>

export type FontTokenKey = keyof typeof fontTokens

export const getFontTokenStyle = (token: FontTokenKey): FontTokenStyle => {
  return fontTokens[token]
}
