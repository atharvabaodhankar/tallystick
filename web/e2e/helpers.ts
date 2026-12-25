import { expect, type Page } from '@playwright/test'

export const PASSWORD = 'correct horse battery'
let count = 0

export async function signUp(page: Page, name = 'Asha') {
  const email = `asha-${Date.now()}-${count++}@example.com`
  await page.goto('/sign-up')
  await page.getByLabel('Name').fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: `Welcome, ${name}` })).toBeVisible()
  return email
}

export const file = (name: string, content: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(content),
})

/** Adds one file from anywhere in the app and lands on its record page. */
export async function addFile(page: Page, upload: ReturnType<typeof file>) {
  await page
    .getByRole('button', { name: /^Freeze (a|your first) file$/ })
    .first()
    .click()
  const dialog = page.getByRole('dialog', { name: 'Freeze files' })
  await dialog.getByLabel('Choose files').setInputFiles(upload)
  await dialog.getByRole('button', { name: 'Freeze it', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: upload.name })).toBeVisible()
}

export const frozen = (page: Page) =>
  expect(page.locator('.record-status').getByText('Frozen', { exact: true })).toBeVisible({ timeout: 40_000 })
