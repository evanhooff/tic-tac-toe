import { expect, test } from '@playwright/test'

test('starts practice and returns to the player form', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('YOUR NAME').fill('Jamie')
  await page.getByRole('button', { name: "Let's practice" }).click()

  await expect(page.getByText('Jamie', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('group', { name: 'Tic tac toe board' })).toBeVisible()

  await page.getByRole('button', { name: 'Change player' }).click()
  await expect(page.getByRole('heading', { name: /What should we call you\?/ })).toBeVisible()
})

test('resets the practice board for a new round', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('YOUR NAME').fill('Jamie')
  await page.getByRole('button', { name: "Let's practice" }).click()

  const board = page.getByRole('group', { name: 'Tic tac toe board' })
  const emptyCell = board.getByRole('button', { name: /empty/ }).first()
  await expect(emptyCell).toBeEnabled()
  const coordinates = (await emptyCell.getAttribute('aria-label'))?.match(/^Row \d, column \d/)
  expect(coordinates).not.toBeNull()
  await emptyCell.click()
  await expect(
    board.getByRole('button', { name: new RegExp(`${coordinates?.[0]}, [XO]$`) }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Restart round' }).click()
  await expect(board.getByRole('button', { name: /empty/ })).toHaveCount(9)
})
