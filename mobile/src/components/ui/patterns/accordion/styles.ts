import type { AccordionVariant } from './accordion.type'

const ACCORDION_CORNER_RADIUS = 14

export const createVariantStyles = (
  variant: AccordionVariant
): Record<string, string | number | { width: number; height: number }> => {
  const variants = {
    bordered: {
      backgroundColor: '#E3EDFB',
      borderColor: '#0F56B3',
      borderRadius: ACCORDION_CORNER_RADIUS
    },
    default: {
      backgroundColor: '#E3EDFB'
    },
    shadow: {
      backgroundColor: '#E3EDFB',
      borderRadius: ACCORDION_CORNER_RADIUS,
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15);'
    },
    split: {
      backgroundColor: '#E3EDFB',
      borderColor: '#D1D5DB',
      borderRadius: ACCORDION_CORNER_RADIUS,
      borderWidth: 1,
      marginBottom: -1
    }
  }

  return variants[variant]
}

export const createSplitItemStyles = (
  variant: AccordionVariant,
  isFirst: boolean,
  isLast: boolean
): Record<string, string | number | { width: number; height: number }> => {
  if (variant !== 'split') {
    return {}
  }

  const baseStyles: Record<string, string | number> = {
    marginBottom: isLast ? 0 : -1
  }

  if (isFirst) {
    baseStyles.borderTopLeftRadius = ACCORDION_CORNER_RADIUS
    baseStyles.borderTopRightRadius = ACCORDION_CORNER_RADIUS
  }

  if (isLast) {
    baseStyles.borderBottomLeftRadius = ACCORDION_CORNER_RADIUS
    baseStyles.borderBottomRightRadius = ACCORDION_CORNER_RADIUS
  }

  return baseStyles
}
