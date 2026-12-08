import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import type { ApiError } from 'shared/utils/api'

/**
 * Puts field errors returned by the API (`error.details`) on the matching inputs.
 * Returns `true` when at least one field error was applied, so the caller can skip
 * showing a generic form-level message.
 */
export function applyServerErrors<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[]
): boolean {
  let applied = false
  for (const [key, message] of Object.entries(error.details ?? {})) {
    if ((fields as readonly string[]).includes(key)) {
      setError(
        key as Path<T>,
        { message, type: 'server' },
        { shouldFocus: !applied }
      )
      applied = true
    }
  }
  return applied
}
