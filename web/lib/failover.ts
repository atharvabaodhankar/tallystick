/**
 * Calls the API at the first address and, if it is down, at the next one. The addresses share one
 * database, so either can answer. Only the last one gets the full wait: a sleeping backup is slow to wake.
 */
export async function fetchFirst(urls: string[], path: string, init: RequestInit = {}): Promise<Response> {
  for (const [i, url] of urls.entries()) {
    const last = i === urls.length - 1
    try {
      const res = await fetch(url + path, { ...init, signal: AbortSignal.timeout(last ? 90_000 : 20_000) })
      // The API answers its own failures with 500, so these come from the platform in front of it
      if (last || ![502, 503, 504].includes(res.status)) return res
    } catch (err) {
      if (last) throw err
    }
  }
  throw new Error('No API address given')
}
