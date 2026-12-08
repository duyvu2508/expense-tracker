import type { TextStyle, ViewStyle } from 'react-native'

import { Colors } from '@theme/colors'
import { getFontTokenStyle } from '@theme/fonts'
import type {
  ColorVariant,
  ContainerStyle,
  RadiusVariant,
  SizeVariant
} from './button.type'

export const containerColorVariants: Record<ColorVariant, ContainerStyle> = {
  bordered: {
    backgroundColor: Colors.transparent,
    borderColor: Colors.borderStrong,
    borderWidth: 1
  },
  default: {
    backgroundColor: Colors.gray_700
  },
  ghost: {
    backgroundColor: Colors.transparent
  },
  primary: {
    backgroundColor: Colors.primary
  },
  secondary: {
    backgroundColor: Colors.primarySoft
  },
  shadow: {
    backgroundColor: Colors.blue_200,
    boxShadow: '0px 4px 6px rgba(0,0,0,0.2)'
  }
}

export const containerRadiusVariants: Record<RadiusVariant, ViewStyle> = {
  lg: { borderRadius: 14 },
  md: { borderRadius: 12 },
  none: { borderRadius: 0 },
  sm: { borderRadius: 8 }
}

export const containerSizeVariants: Record<SizeVariant, ViewStyle> = {
  lg: { height: 52 },
  md: { height: 40 },
  sm: { height: 32 }
}

export const textColorVariants: Record<ColorVariant, TextStyle> = {
  bordered: { color: Colors.ink },
  default: { color: Colors.white },
  ghost: { color: Colors.ink },
  primary: { color: Colors.white },
  secondary: { color: Colors.primary },
  shadow: { color: Colors.gray_darkest }
}

export const textSizeVariants: Record<SizeVariant, TextStyle> = {
  lg: { ...getFontTokenStyle('font.heading.small') },
  md: { ...getFontTokenStyle('font.heading.xsmall') },
  sm: { ...getFontTokenStyle('font.body.small') }
}
