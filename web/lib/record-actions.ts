'use server'

import { revalidatePath } from 'next/cache'
import { ApiError, api, apiFetch, toError } from './api'
import { sessionToken } from './supabase'
import type { ApiKey, ProofRecord } from './types'

type Result<T> = { data: T; error?: undefined } | { data?: undefined; error: string }

/** Actions return failures as text: thrown messages are hidden from the browser in production. */
async function attempt<T>(work: () => Promise<T>): Promise<Result<T>> {
  try {
    return { data: await work() }
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message }
    throw err
  }
}

export type Added = { id: string; existed: boolean }

export async function addRecord(item: {
  hash: string
  label: string
  shared: boolean
}): Promise<Result<Added>> {
  return attempt(async () => {
    const token = await sessionToken()
    if (!token) throw new ApiError(401, 'Your session ended. Sign in again.')
    const body = { hash: item.hash, label: item.label || undefined, shared: item.shared }
    const res = await apiFetch('/v1/records', { method: 'POST', body, token })
    if (!res.ok) throw await toError(res)
    const record: ProofRecord = await res.json()
    return { id: record.id, existed: res.status === 200 }
  })
}

export async function updateRecord(id: string, change: { label?: string; shared?: boolean }) {
  return attempt(async () => {
    await api(`/v1/records/${encodeURIComponent(id)}`, { method: 'PATCH', body: change })
    revalidatePath('/app/records/[id]', 'page')
  })
}

export async function findRecords(q: string) {
  return attempt(async () => {
    const { records } = await api<{ records: ProofRecord[] }>(
      `/v1/records?limit=5&q=${encodeURIComponent(q)}`
    )
    return records.map(({ id, hash, label, status }) => ({ id, hash, label, status }))
  })
}

export async function createKey(name: string) {
  return attempt(async () => {
    const created = await api<ApiKey & { key: string }>('/v1/keys', { method: 'POST', body: { name } })
    revalidatePath('/app/keys')
    return created
  })
}

export async function revokeKey(id: string) {
  return attempt(async () => {
    await api(`/v1/keys/${encodeURIComponent(id)}`, { method: 'DELETE' })
    revalidatePath('/app/keys')
  })
}

export async function saveShareByDefault(shareByDefault: boolean) {
  return attempt(() => api('/v1/settings', { method: 'PATCH', body: { shareByDefault } }))
}
