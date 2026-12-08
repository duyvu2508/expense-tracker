import { z } from 'zod'

export const CATEGORY_NAME_MAX = 30

export const categoryFormSchema = z.object({
  color: z.string().min(1, 'Pick a color'),
  icon: z.string().min(1, 'Pick an icon'),
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(CATEGORY_NAME_MAX, `At most ${CATEGORY_NAME_MAX} characters`)
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>
