import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { env } from './env'
import { sessionToken } from './supabase'
import type { Me } from './types'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

/** Raw response, for callers that need the status code or a non-JSON body. */
export async function apiFetch(
  path: string,
  init: { method?: string; body?: unknown; token?: string | null } = {}
) {
  const { method = 'GET', body, token } = init
  try {
    return await fetch(env.apiUrl + path, {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout(60_000), // a sleeping free-tier server takes a while to wake
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(503, 'The service is not responding. Try again in a minute.')
  }
}

export async function toError(res: Response) {
  const data = await res.json().catch(() => null)
  return new ApiError(res.status, data?.error?.message ?? 'Something went wrong. Try again in a minute.')
}

/** Calls the API as the signed-in person. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = await sessionToken()
  if (!token) redirect('/sign-in')
  const res = await apiFetch(path, { ...init, token })
  if (res.status === 401) redirect('/sign-in?expired=1')
  if (!res.ok) throw await toError(res)
  return res.status === 204 ? (undefined as T) : res.json()
}

export const getMe = cache(() => api<Me>('/v1/me'))
