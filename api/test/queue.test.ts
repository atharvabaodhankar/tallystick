import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { anchorLater } from '../src/queue.js'

const queue = {
  name: 'projects/p/locations/r/queues/anchor',
  url: 'https://api.example.com/internal/anchor',
  secret: 'shh',
  seconds: 300,
}

function fakeGoogle(status = 200) {
  const tasks: { name: string; scheduleTime: string; httpRequest: { url: string; headers: object } }[] = []
  const send = (async (url: string, init: RequestInit) => {
    if (url.startsWith('http://metadata')) return Response.json({ access_token: 'token' })
    assert.equal(url, `https://cloudtasks.googleapis.com/v2/${queue.name}/tasks`)
    assert.equal((init.headers as Record<string, string>).authorization, 'Bearer token')
    tasks.push(JSON.parse(init.body as string).task)
    return new Response('{}', { status })
  }) as typeof fetch
  return { tasks, send }
}

test('records in one window share a task that runs when the window ends', async () => {
  const { tasks, send } = fakeGoogle()
  let now = Date.parse('2027-01-05T10:00:00Z')
  const later = anchorLater(queue, send, () => now)
  await later()
  now += 299_000
  await later()
  now += 1_000
  await later()

  assert.deepEqual(
    tasks.map((t) => t.scheduleTime),
    ['2027-01-05T10:05:00.000Z', '2027-01-05T10:05:00.000Z', '2027-01-05T10:10:00.000Z']
  )
  assert.equal(tasks[0]?.name, tasks[1]?.name)
  assert.notEqual(tasks[1]?.name, tasks[2]?.name)
  assert.equal(tasks[0]?.httpRequest.url, queue.url)
  assert.deepEqual(tasks[0]?.httpRequest.headers, { 'x-anchor-secret': 'shh' })
})

test('a repeated task is fine, and a failure is logged but never thrown', async () => {
  const log = mock.method(console, 'error', () => {})
  try {
    await anchorLater(queue, fakeGoogle(409).send)()
    assert.equal(log.mock.callCount(), 0)
    await anchorLater(queue, fakeGoogle(403).send)()
    assert.equal(log.mock.callCount(), 1)
  } finally {
    log.mock.restore()
  }
})
