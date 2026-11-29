import { expect, test } from '@playwright/test'

test('shows component examples and their variants', async ({ page }) => {
  await page.goto('/components')

  await expect(page.getByRole('heading', { name: 'Component library.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Weather indicator' })).toBeVisible()
  await expect(page.getByText('Clear night')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Status bar' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Scoreboard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Game status actions' })).toBeVisible()
})
