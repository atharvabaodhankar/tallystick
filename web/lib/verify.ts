import { fetchFirst } from './failover'
import type { SharedRecord, VerifyResult } from './types'

/** Called from the browser: the check is public and needs no account. */
export async function verifyHash(
  apiUrls: string[],
  hash: string,
  proof?: SharedRecord['proof']
): Promise<VerifyResult> {
  let res: Response
  try {
    res = await fetchFirst(apiUrls, '/v1/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(proof ? { hash, proof } : { hash }),
    })
  } catch {
    throw new Error('Could not reach the service. Check your connection and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok)
    throw new Error(data?.error?.message ?? 'The check could not be completed. Try again in a minute.')
  return data
}
