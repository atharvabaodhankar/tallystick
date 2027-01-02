import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { addFile, file, frozen, PASSWORD, signUp } from './helpers'

test('freeze a file, see it frozen, share it, and check copies', async ({ page, browser }) => {
  const original = file('contract.txt', `Signed on ${Date.now()}`)
  const changed = file('contract.txt', 'Signed on another day')

  await signUp(page)
  await addFile(page, original)
  await expect(page.locator('.record-status').getByText('Freezing')).toBeVisible()
  await frozen(page) // updates by itself, no reload

  await page.getByLabel('Check your copy').setInputFiles(changed)
  await expect(page.getByText('contract.txt does not match.')).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download proof' }).click()
  const proofPath = await (await download).path()
  expect(JSON.parse(await readFile(proofPath, 'utf8')).proof.path).toEqual(expect.any(Array))

  await page.getByRole('switch', { name: 'Share proof by link' }).click()
  await expect(page.getByText('Saved', { exact: true })).toBeVisible()
  const link = await page.locator('.share-link a').getAttribute('href')

  // Someone without an account
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto(link as string)
  await expect(visitor.getByRole('heading', { name: 'Proof for contract.txt' })).toBeVisible()
  await visitor.getByLabel('Check your copy').setInputFiles(original)
  await expect(visitor.getByText('contract.txt matches.')).toBeVisible()
  await visitor.getByLabel('Check another file').setInputFiles(changed)
  await expect(visitor.getByText('contract.txt does not match.')).toBeVisible()

  await visitor.goto('/verify')
  await visitor.getByLabel('Choose a file to check').setInputFiles(original)
  await expect(visitor.getByRole('heading', { name: 'It matches' })).toBeFocused()
  await visitor.getByLabel('Choose a file to check').setInputFiles(changed)
  await expect(visitor.getByRole('heading', { name: 'No match found' })).toBeVisible()

  // With the proof file, the answer comes from the chain
  await visitor.getByText('I have a proof file').click()
  await visitor.getByLabel('Choose proof file').setInputFiles({
    name: 'proof.json',
    mimeType: 'application/json',
    buffer: await readFile(proofPath),
  })
  await visitor.getByLabel('Choose a file to check').setInputFiles(original)
  await expect(visitor.getByRole('heading', { name: 'It matches' })).toBeVisible()

  // Turning sharing off closes the link
  await page.getByRole('switch', { name: 'Share proof by link' }).click()
  await expect(page.locator('.share-link')).toBeHidden()
  await expect(async () => expect((await visitor.goto(link as string))?.status()).toBe(404)).toPass()
})

test('add several files, then search, filter, rename and export', async ({ page }) => {
  await signUp(page)
  await page.getByRole('button', { name: 'Freeze your first file' }).click()
  const dialog = page.getByRole('dialog', { name: 'Freeze files' })
  await dialog
    .getByLabel('Choose files')
    .setInputFiles([file('march.csv', `m${Date.now()}`), file('april.csv', `a${Date.now()}`)])
  await dialog.getByLabel('Name', { exact: true }).first().fill('March payroll')
  await dialog.getByRole('button', { name: 'Freeze 2 files' }).click()

  await expect(page.getByText('Your 2 files are saved')).toBeVisible()
  const rows = page.getByRole('row').filter({ has: page.getByRole('link') })
  await expect(rows).toHaveCount(2)

  await page.getByLabel('Search my files').fill('payroll')
  await expect(rows).toHaveCount(1)
  await expect(page).toHaveURL(/q=payroll/)
  await page.getByLabel('Search my files').fill('nothing like this')
  await expect(page.getByRole('heading', { name: 'No matching files' })).toBeVisible()
  await page.getByRole('link', { name: 'Clear search and filters' }).click()
  await expect(rows).toHaveCount(2)
  await expect(page.getByLabel('Search my files')).toHaveValue('')

  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Export as CSV' }).click()
  expect(await readFile(await (await download).path(), 'utf8')).toContain('March payroll')

  await page.getByRole('link', { name: 'march payroll' }).click()
  await frozen(page)
  await page.getByRole('button', { name: 'Rename' }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('March payroll, final')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'March payroll, final' })).toBeVisible()

  await page.goto('/app/records')
  await page.getByRole('link', { name: 'Freezing', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No matching files' })).toBeVisible()
})

test('add text, and get the existing record when it is added again', async ({ page }) => {
  await signUp(page)
  const text = `Meeting notes ${Date.now()}`
  const urls: string[] = []
  for (let i = 0; i < 2; i++) {
    await page.goto('/app')
    await page
      .getByRole('button', { name: /^Freeze/ })
      .first()
      .click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('radio', { name: 'Text' }).check()
    await dialog.getByRole('button', { name: 'Freeze it', exact: true }).click()
    await expect(dialog.getByRole('alert')).toContainText('Type or paste the text first')
    await dialog.getByLabel('Text', { exact: true }).last().fill(text)
    await dialog.getByRole('button', { name: 'Freeze it', exact: true }).click()
    await page.waitForURL(/\/app\/records\/.+/)
    urls.push(page.url())
  }
  expect(urls[0]).toBe(urls[1])
})

test('create, use and revoke an API key', async ({ page, request }) => {
  await signUp(page)
  await page.goto('/app/keys')
  await expect(page.getByRole('heading', { name: 'No active keys' })).toBeVisible()
  await page.getByRole('button', { name: 'Create key' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Create key' }).click()
  await expect(dialog.getByLabel('Name')).toBeFocused()
  await expect(dialog.getByText('Give the key a name.')).toBeVisible()
  await dialog.getByLabel('Name').fill('Billing server')
  await dialog.getByRole('button', { name: 'Create key' }).click()
  const key = await dialog.locator('.secret code').innerText()
  await dialog.getByRole('button', { name: 'Done' }).click()

  const call = () =>
    request.post('http://localhost:4000/v1/records', {
      headers: { authorization: `Bearer ${key}` },
      data: { hash: 'ab'.repeat(32), label: 'From the API' },
    })
  expect((await call()).status()).toBe(201)
  await page.goto('/app/records')
  await expect(page.getByRole('row', { name: /From the API/ })).toContainText('Billing server')

  await page.goto('/app/keys')
  await expect(page.getByText('Last used')).toBeVisible()
  await expect(page.getByText(key)).toHaveCount(0) // never shown again
  await page.getByRole('button', { name: 'Revoke Billing server' }).click()
  await page.getByRole('button', { name: 'Revoke key' }).click()
  await expect(page.getByRole('heading', { name: 'No active keys' })).toBeVisible()
  expect((await call()).status()).toBe(401)
})

test('settings: name, password, sharing default', async ({ page }) => {
  const email = await signUp(page)
  await page.goto('/app/settings')
  await page.getByLabel('Name').fill('Asha Rao')
  await page.getByRole('button', { name: 'Save name' }).click()
  await expect(page.getByRole('button', { name: 'Account: Asha Rao' })).toBeVisible()

  await page.getByRole('switch', { name: 'Share new proofs by default' }).click()
  await expect(page.getByText('Saved', { exact: true }).last()).toBeVisible()
  await page.getByRole('button', { name: 'Search Ctrl K' }).click()
  await page.getByRole('option', { name: 'Freeze files' }).click()
  await expect(page.getByRole('switch', { name: 'Share proof by link' })).toBeChecked()
  await page.keyboard.press('Escape')

  await page.getByRole('textbox', { name: 'New password' }).fill('short')
  await page.getByRole('button', { name: 'Change password' }).click()
  await expect(page.getByRole('textbox', { name: 'New password' })).toBeFocused()
  await page.getByRole('textbox', { name: 'New password' }).fill('a much longer password')
  await page.getByRole('button', { name: 'Change password' }).click()
  await expect(page.getByText('Password changed')).toBeVisible()

  await page.getByRole('button', { name: /^Account/ }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/app/keys')
  await expect(page).toHaveURL('/sign-in?next=%2Fapp%2Fkeys')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'don’t match' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Password' }).fill('a much longer password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL('/app/keys')
})

test('sign-in ignores a return address on another site', async ({ page }) => {
  const email = await signUp(page)
  await page.context().clearCookies()
  await page.goto('/sign-in?next=//evil.example')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL('/app')
})

test('scripts cannot read the session', async ({ page }) => {
  await signUp(page)
  expect(await page.evaluate(() => document.cookie)).not.toContain('auth-token')
})

test('command menu and shortcuts work from the keyboard', async ({ page }) => {
  await signUp(page)
  await addFile(page, file('lease.pdf', `lease ${Date.now()}`))
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('lease')
  await expect(page.getByRole('option', { name: 'lease.pdf' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('sett')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/app/settings')

  await page.keyboard.press('n')
  await expect(page.getByRole('dialog', { name: 'Freeze files' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('switch', { name: 'Single-key shortcuts' }).click()
  await page.keyboard.press('n')
  await expect(page.getByRole('dialog', { name: 'Freeze files' })).toBeHidden()
})
