import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { addFile, file, frozen, signUp } from './helpers'

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(255, 255, 255)'
const DARK = 'rgb(18, 13, 59)'

test('theme follows the device until one is chosen, and is right on first paint', async ({ page }) => {
  await signUp(page)
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await background(page)).toBe(DARK)
  await page.emulateMedia({ colorScheme: 'light' })
  expect(await background(page)).toBe(LIGHT)

  await page.goto('/app/settings')
  await page.getByRole('radio', { name: 'Dark' }).check()
  expect(await background(page)).toBe(DARK)
  // In the HTML itself, so there is nothing to flash
  const html = await (await page.request.get('/app/settings')).text()
  expect(html).toContain('data-theme="dark"')
  await page.goto('/')
  expect(await background(page)).toBe(DARK)
})

test('density and time zone apply to lists', async ({ page }) => {
  await signUp(page)
  await addFile(page, file('zone.txt', `zone ${Date.now()}`))
  await page.goto('/app/settings')
  await page.getByRole('radio', { name: 'Compact' }).check()
  await page.getByLabel('Time zone').selectOption('Pacific/Kiritimati')
  await page.goto('/app/records')
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact')
  const time = page.getByRole('row', { name: /zone\.txt/ }).locator('time')
  const expected = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Pacific/Kiritimati',
  }).format(new Date((await time.getAttribute('datetime')) as string))
  await expect(time).toHaveText(expected)
})

test('the landing page melts a changed copy', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Still frozen. This is the original.')).toBeVisible()
  await page.getByLabel('Edit this invoice').fill('Invoice 2041: 13 desks, paid in full on 14 March.')
  await expect(page.getByText('It melted. This isn’t the original anymore.')).toBeVisible()
  await page.getByRole('button', { name: 'Undo my change' }).click()
  await expect(page.getByText('Still frozen. This is the original.')).toBeVisible()
})

test('opening the site wakes the API, and a slow answer is explained', async ({ page }) => {
  const woken = page.waitForRequest(/\/health$/)
  await page.goto('/')
  await woken
  await page.goto('/verify')
  await page.route('**/v1/verify', async (route) => {
    await new Promise((r) => setTimeout(r, 4500))
    await route.continue()
  })
  await page.getByLabel('Choose a file to check').setInputFiles(file('slow.txt', 'slow'))
  await expect(page.getByText('Waking up our server.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'No match found' })).toBeVisible()
  await expect(page.getByText('Waking up our server.')).toBeHidden()
})

test('the ice pops can be thrown, and rest when motion is reduced', async ({ page }) => {
  await page.goto('/')
  const pop = page.locator('.pile > div').first()
  const at = () => pop.evaluate((el) => el.getBoundingClientRect().x)
  // Wait until the pile has settled
  let last = Number.NaN
  await expect(async () => {
    const now = await at()
    const still = Math.abs(now - last) < 0.5
    last = now
    expect(still).toBe(true)
  }).toPass({ intervals: [600] })
  const box = (await pop.boundingBox()) as { x: number; y: number; width: number; height: number }
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 300, box.y - 60, { steps: 8 })
  await expect.poll(async () => (await at()) - box.x).toBeGreaterThan(60)
  await page.mouse.up()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => pop.evaluate((el) => el.style.transform)).toBe('')
})

test('every page passes axe in both themes and fits a 360px screen', async ({ page }) => {
  test.setTimeout(240_000)
  const problems: string[] = []

  async function check(name: string) {
    for (const theme of ['light', 'dark'] as const) {
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t
      }, theme)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze()
      for (const v of violations) problems.push(`${name} ${theme}: ${v.id} ${v.nodes[0]?.target}`)
    }
    await page.setViewportSize({ width: 360, height: 740 })
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (extra > 0) problems.push(`${name}: ${extra}px wider than a 360px screen`)
    await page.setViewportSize({ width: 1280, height: 800 })
  }
  async function visit(path: string) {
    await page.goto(path)
    await expect(page.locator('h1').first()).toBeAttached()
    // The page can arrive hidden, a moment before it replaces the loading placeholder
    await expect(page.locator('.skeleton')).toHaveCount(0)
    await check(path)
  }

  for (const path of ['/', '/verify', '/docs', '/sign-in', '/sign-up', '/forgot-password', '/nowhere']) {
    await visit(path)
  }
  await page.goto('/verify')
  await page.getByLabel('Choose a file to check').setInputFiles(file('x.txt', 'never recorded'))
  await expect(page.getByRole('heading', { name: 'No match found' })).toBeVisible()
  await check('/verify with a result')

  await signUp(page)
  await check('first run')
  await visit('/app/records')
  await visit('/app/keys')
  await visit('/app/settings')

  await page.goto('/app')
  await addFile(
    page,
    file('a long file name that goes on for a while, version 7 (final).txt', `${Date.now()}`)
  )
  const record = page.url()
  await visit('/app') // while something is waiting
  await page.goto(record)
  await frozen(page)
  await page.getByRole('switch', { name: 'Share proof by link' }).click()
  await page.getByLabel('Check your copy').setInputFiles(file('other.txt', 'other'))
  await expect(page.getByText('other.txt does not match.')).toBeVisible()
  await check('record')
  const shared = (await page.locator('.share-link a').getAttribute('href')) as string
  await visit(shared)
  await visit('/app')
  await visit('/app/records')
  await visit('/app/records/none')

  await page.goto('/app/records')
  await page.getByRole('button', { name: 'Freeze a file' }).click()
  await page.getByLabel('Choose files').setInputFiles(file('new.txt', 'new'))
  await check('add dialog')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('option').first()).toBeVisible()
  await check('command menu')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /^Account/ }).click()
  await check('account menu')

  expect(problems).toEqual([])
})
