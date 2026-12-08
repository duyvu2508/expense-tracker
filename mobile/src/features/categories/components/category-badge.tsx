import { View } from 'react-native'

import type { Category } from '../types'
import { categoryColor, categoryIcon, categoryTint } from '../visuals'

const DEFAULT_SIZE = 36
const ICON_RATIO = 0.5
const RADIUS_RATIO = 0.3

/** A soft tile in the category's colour with the glyph in full colour. */
export function CategoryBadge({
  category,
  size = DEFAULT_SIZE
}: Readonly<{ category: Pick<Category, 'icon' | 'color'>; size?: number }>) {
  const IconComponent = categoryIcon(category.icon)
  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: categoryTint(category.color),
        borderCurve: 'continuous',
        borderRadius: size * RADIUS_RATIO,
        height: size,
        justifyContent: 'center',
        width: size
      }}
    >
      <IconComponent
        color={categoryColor(category.color)}
        size={size * ICON_RATIO}
        weight='fill'
      />
    </View>
  )
}
