const TOKEN_URL = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token'

export type Queue = {
  /** projects/<project>/locations/<region>/queues/<name> */
  name: string
  /** This API's own /internal/anchor address */
  url: string
  secret: string
  seconds: number
}

/**
 * Returns a function that asks Google Cloud Tasks to call /internal/anchor when the current window of
 * `seconds` ends. The task is named after its window, so all records in one window share one call.
 * It never throws: a record is already saved by then, and the next one or the daily backup picks it up.
 */
export function anchorLater(queue: Queue, send: typeof fetch = fetch, now: () => number = Date.now) {
  return async () => {
    const window = Math.floor(now() / 1000 / queue.seconds) + 1
    try {
      const signal = AbortSignal.timeout(5000)
      const auth = await send(TOKEN_URL, { headers: { 'Metadata-Flavor': 'Google' }, signal })
      if (!auth.ok) throw new Error(`no access token (${auth.status})`)
      const { access_token } = (await auth.json()) as { access_token: string }

      const res = await send(`https://cloudtasks.googleapis.com/v2/${queue.name}/tasks`, {
        method: 'POST',
        headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          task: {
            name: `${queue.name}/tasks/anchor-${queue.seconds}-${window}`,
            scheduleTime: new Date(window * queue.seconds * 1000).toISOString(),
            httpRequest: { httpMethod: 'POST', url: queue.url, headers: { 'x-anchor-secret': queue.secret } },
          },
        }),
        signal,
      })
      // 409: an earlier record in this window already asked
      if (!res.ok && res.status !== 409) throw new Error(`${res.status} ${await res.text()}`)
    } catch (err) {
      console.error('Could not schedule anchoring:', err)
    }
  }
}
