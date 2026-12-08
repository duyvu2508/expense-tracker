import ky, { HTTPError, type Options, TimeoutError } from 'ky'
import { API_CONFIG } from './config'

const HTTP_UNAUTHORIZED = 401
const HTTP_SERVER_ERROR = 500

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN'

/**
 * The single error type every request rejects with, so screens can show
 * `error.message` and forms can map `error.details` onto their fields.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly details?: Record<string, string>

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, string>
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

type ErrorBody = {
  error?: {
    code?: ApiErrorCode
    message?: string
    details?: Record<string, string>
  }
}

//#region auth wiring (set by the auth store, kept here to avoid an import cycle)
let getAccessToken: () => string | null = () => null
let onUnauthorized: () => void = () => undefined

export function configureApiAuth(options: {
  getToken: () => string | null
  onUnauthorized: () => void
}) {
  getAccessToken = options.getToken
  onUnauthorized = options.onUnauthorized
}
//#endregion

export interface ApiParams {
  url: string
  method?: HttpMethod
  data?: unknown
  searchParams?: Record<string, string | number | undefined>
  signal?: AbortSignal
}

const client = ky.create({
  baseUrl: `${API_CONFIG.baseURL}/`,
  headers: { Accept: 'application/json' },
  retry: 0,
  timeout: API_CONFIG.timeoutMs
})

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }
  if (error instanceof HTTPError) {
    const body = (typeof error.data === 'object' ? error.data : undefined) as
      | ErrorBody
      | undefined
    const status = error.response.status
    return new ApiError(
      status,
      body?.error?.code ??
        (status >= HTTP_SERVER_ERROR ? 'INTERNAL_ERROR' : 'UNKNOWN'),
      body?.error?.message ??
        (status >= HTTP_SERVER_ERROR
          ? 'The server ran into a problem. Please try again.'
          : 'Something went wrong. Please try again.'),
      body?.error?.details
    )
  }
  if (error instanceof TimeoutError) {
    return new ApiError(0, 'TIMEOUT', 'The server took too long to respond.')
  }
  return new ApiError(
    0,
    'NETWORK_ERROR',
    'Cannot reach the server. Check your connection and try again.'
  )
}

export async function api<T>({
  url,
  method = 'get',
  data,
  searchParams,
  signal
}: ApiParams): Promise<T> {
  const token = getAccessToken()
  const cleanParams = searchParams
    ? Object.fromEntries(
        Object.entries(searchParams).filter(
          ([, v]) => v !== undefined && v !== ''
        ) as [string, string | number][]
      )
    : undefined

  const options: Options = {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    json: data,
    method,
    searchParams: cleanParams,
    signal
  }

  try {
    return await client(url.replace(/^\//, ''), options).json<T>()
  } catch (error) {
    const apiError = toApiError(error)
    if (__DEV__) {
      console.info(
        `[api] ${method.toUpperCase()} ${url} failed:`,
        apiError.code,
        apiError.message
      )
    }
    // Any 401 on an authenticated call means the session is gone.
    if (apiError.status === HTTP_UNAUTHORIZED && token) {
      onUnauthorized()
    }
    throw apiError
  }
}
