import { useState } from 'react'

import { FloatingSheet } from '@components/ui/patterns/floating-sheet/floating-sheet.index'
import { CategoryForm } from '@features/categories/category-form'
import { ExpenseForm } from '@features/expenses/expense-form'
import {
  clearFormSheet,
  closeFormSheet,
  openCategoryForm,
  useCategorySheet,
  useExpenseSheet
} from 'store/use-form-sheets.store'

const closeExpense = () => closeFormSheet('expense')
const clearExpense = () => clearFormSheet('expense')
const closeCategory = () => closeFormSheet('category')
const clearCategory = () => clearFormSheet('category')
const openCategoryFromExpense = () => openCategoryForm(true)

/**
 * The app's form sheets (new/edit expense, new category), mounted once over the tabs
 * and opened from anywhere with `openExpenseForm()` / `openCategoryForm()`.
 * "New" in the expense form opens the category sheet on top of it; the category it
 * creates is then selected in the expense form.
 */
export function FormSheets(): React.JSX.Element {
  const expense = useExpenseSheet()
  const category = useCategorySheet()
  const [expenseDirty, setExpenseDirty] = useState(false)
  const [createdCategory, setCreatedCategory] = useState<{
    forKey: number
    id: string
  } | null>(null)

  const handleExpenseClosed = () => {
    setExpenseDirty(false)
    setCreatedCategory(null)
    clearExpense()
  }

  return (
    <>
      <FloatingSheet
        dismissible={!expenseDirty}
        onClose={handleExpenseClosed}
        size='screen'
        visible={expense?.visible ?? false}
      >
        {expense ? (
          <ExpenseForm
            expenseId={expense.params.expenseId}
            key={expense.key}
            newCategoryId={
              createdCategory?.forKey === expense.key
                ? createdCategory.id
                : undefined
            }
            onClose={closeExpense}
            onCreateCategory={openCategoryFromExpense}
            onDirtyChange={setExpenseDirty}
          />
        ) : null}
      </FloatingSheet>

      <FloatingSheet
        onClose={clearCategory}
        size='screen'
        visible={category?.visible ?? false}
      >
        {category ? (
          <CategoryForm
            key={category.key}
            onClose={closeCategory}
            onCreated={(created) => {
              if (category.params.fromExpenseForm && expense) {
                setCreatedCategory({ forKey: expense.key, id: created.id })
              }
              closeCategory()
            }}
          />
        ) : null}
      </FloatingSheet>
    </>
  )
}
