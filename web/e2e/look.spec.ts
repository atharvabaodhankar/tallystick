import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { addFile, file, onChain, signUp } from './helpers'

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(247, 244, 247)'
const DARK = 'rgb(27, 14, 24)'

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

test('the landing page shows a changed copy not fitting', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('The halves fit.')).toBeVisible()
  await page.getByLabel(/Your copy/).fill('Invoice 2041: 13 desks, paid in full on 14 March.')
  await expect(page.getByText('The halves don’t fit.')).toBeVisible()
  await page.getByRole('button', { name: 'Put it back' }).click()
  await expect(page.getByText('The halves fit.')).toBeVisible()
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
    await check(path)
  }

  for (const path of ['/', '/verify', '/docs', '/sign-in', '/sign-up', '/forgot-password', '/nowhere']) {
    await visit(path)
  }
  await page.goto('/verify')
  await page.getByLabel('Choose a file to check').setInputFiles(file('x.txt', 'never recorded'))
  await expect(page.getByRole('heading', { name: 'No match on record' })).toBeVisible()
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
  await onChain(page)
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
  await page.getByRole('button', { name: 'Add record' }).click()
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
