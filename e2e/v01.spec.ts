import { expect, test } from '@playwright/test'

test('imports a pack and reads a target definition', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('选择词包 JSON').setInputFiles('e2e/fixtures/test-pack.json')

  await expect(page.getByRole('heading', { name: 'School Project' })).toBeVisible()
  await expect(page.getByText('Mia', { exact: false })).toBeVisible()

  await page.getByRole('button', { name: 'took part' }).click()
  await expect(page.getByRole('dialog', { name: 'take part释义' })).toContainText('参加')
})

test('keeps translations collapsed and exposes search, word list, and contents', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('选择词包 JSON').setInputFiles('e2e/fixtures/test-pack.json')
  await expect(page.getByRole('heading', { name: 'School Project' })).toBeVisible()

  await expect(page.getByTestId('translation-b-school-project')).toHaveCount(0)
  await page.getByRole('button', { name: '更多' }).click()
  await page.getByRole('menuitem', { name: '全部展开翻译' }).click()
  await expect(page.getByTestId('translation-b-school-project')).toBeVisible()

  await page.getByRole('button', { name: '词表' }).click()
  await expect(page.getByRole('dialog', { name: '词表' })).toBeVisible()
  await page.getByRole('button', { name: 'take part' }).click()
  await expect(page.getByRole('dialog', { name: '词表' })).toHaveCount(0)

  await page.getByRole('button', { name: '搜索' }).click()
  await page.getByRole('textbox', { name: '搜索词包' }).fill('took part')
  await expect(page.getByRole('button', { name: /英文.*took part/i })).toBeVisible()
})
