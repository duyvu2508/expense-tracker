import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { z } from 'zod'

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'

/** Thrown from route handlers; turned into a JSON error response by `app.onError`. */
export class ApiError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, string>
  ) {
    super(message)
  }
}

export function errorBody(code: ErrorCode, message: string, details?: Record<string, string>) {
  return { error: { code, message, ...(details ? { details } : {}) } }
}

/** Parse `input` with `schema`, or throw a 400 with one message per field. */
export function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input)
  if (result.success) {
    return result.data
  }
  const details: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_'
    details[key] ??= issue.message
  }
  const first = Object.values(details)[0] ?? 'Invalid request'
  throw new ApiError(400, 'VALIDATION_ERROR', first, details)
}

export async function readJson(c: Context): Promise<unknown> {
  try {
    return await c.req.json()
  } catch {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Request body must be valid JSON')
  }
}
