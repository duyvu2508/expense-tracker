import { create } from 'zustand'

/**
 * Which form sheet is open. Any screen can open a form with `openExpenseForm()` /
 * `openCategoryForm()`; `FormSheets` (mounted once over the tabs) renders them.
 *
 * `visible` and the params are separate so a sheet keeps its content while it
 * animates out: closing only flips `visible`, and the params are cleared once the
 * sheet has finished closing.
 */
type SheetEntry<P> = { params: P; visible: boolean; key: number } | null

type FormSheetsState = {
  expense: SheetEntry<{ expenseId?: string }>
  category: SheetEntry<{ fromExpenseForm: boolean }>
}

const useFormSheetsStore = create<FormSheetsState>(() => ({
  category: null,
  expense: null
}))

let nextKey = 0

export function openExpenseForm(expenseId?: string) {
  nextKey += 1
  useFormSheetsStore.setState({
    expense: { key: nextKey, params: { expenseId }, visible: true }
  })
}

export function openCategoryForm(fromExpenseForm = false) {
  nextKey += 1
  useFormSheetsStore.setState({
    category: { key: nextKey, params: { fromExpenseForm }, visible: true }
  })
}

type SheetName = keyof FormSheetsState

/** Starts closing a sheet (its content stays until the animation ends). */
export function closeFormSheet(name: SheetName) {
  const entry = useFormSheetsStore.getState()[name]
  if (entry) {
    useFormSheetsStore.setState({ [name]: { ...entry, visible: false } })
  }
}

/** Forgets a sheet once it has finished closing. */
export function clearFormSheet(name: SheetName) {
  useFormSheetsStore.setState({ [name]: null })
}

export const useExpenseSheet = () => useFormSheetsStore((s) => s.expense)
export const useCategorySheet = () => useFormSheetsStore((s) => s.category)
