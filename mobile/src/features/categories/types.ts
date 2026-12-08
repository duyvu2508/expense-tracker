export type Category = {
  id: string
  name: string
  /** Icon key, rendered by `categoryIcon()` in `visuals.ts`. */
  icon: string
  /** Colour key, rendered by `categoryColor()` in `visuals.ts`. */
  color: string
  isDefault: boolean
}

export type CategoryInput = Pick<Category, 'name' | 'icon' | 'color'>
