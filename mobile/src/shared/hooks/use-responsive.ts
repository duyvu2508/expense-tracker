import { useWindowDimensions } from 'react-native'

const TABLET_MIN_SHORT_SIDE = 600

/** Max width for reading/forms so lines stay comfortable on tablets and in landscape. */
export const CONTENT_MAX_WIDTH = 720
export const FORM_MAX_WIDTH = 560
/** Minimum horizontal padding of screen content. */
export const SCREEN_PADDING = 20
const WIDE_MIN_WIDTH = 900

/**
 * Layout facts derived from the *current* window, so components re-render on rotation,
 * split view and window resize (unlike `Dimensions.get` at module load).
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const isTablet = Math.min(width, height) >= TABLET_MIN_SHORT_SIDE
  const isWide = width >= WIDE_MIN_WIDTH

  return {
    height,
    isLandscape,
    isTablet,
    isWide,
    /** Horizontal padding that keeps content centred in a max-width column. */
    sidePadding: (maxWidth: number, minPadding = 16) =>
      Math.max(minPadding, (width - maxWidth) / 2),
    width
  }
}
