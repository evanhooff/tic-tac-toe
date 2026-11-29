// Each player gets their own browser context (separate localStorage = separate
// anonymous Supabase user), so one Playwright test can play both sides.
//
// Run against a STAGING Supabase project, never production:
//   BASE_URL=http://localhost:3000 PRODUCTION_URL=https://example.com npx playwright test

import type { Browser, Page } from '@playwright/test'
import { expect, protectVercelPreview, test } from './fixtures'

const cell = (p: Page, i: number) => p.getByTestId(`cell-${i}`);

/** Player A creates a game; player B opens the shared link and joins. */
async function startPair(browser: Browser, label: string) {
  const ctxA = await browser.newContext();
  const ctxB = await browser.newContext();
  await protectVercelPreview(ctxA)
  await protectVercelPreview(ctxB)
  const a = await ctxA.newPage();
  const b = await ctxB.newPage();

  try {
    await a.goto('/');
    await a.getByPlaceholder('e.g. Jamie').fill(`Alice-${label}`);
    await a.getByRole('button', { name: 'Invite a friend' }).click();
    await a.waitForURL(/\/game\/[0-9a-f-]{36}/);
    const gameUrl = a.url();

    await b.goto(gameUrl);
    await b.getByPlaceholder('Enter your name').fill(`Bob-${label}`);
    await b.getByRole('button', { name: 'Join game' }).click();
    await expect(cell(a, 0)).toBeVisible();
    await expect(cell(b, 0)).toBeVisible();

    return {
      a,
      b,
      gameUrl,
      close: async () => {
        await ctxA.close();
        await ctxB.close();
      },
    };
  } catch (error) {
    await ctxA.close();
    await ctxB.close();
    throw error;
  }
}

/** A (X) wins with the top row. Buttons are disabled out of turn, so
 *  Playwright's click() automatically waits for the right moment. */
async function xWinsTopRow(a: Page, b: Page) {
  await cell(a, 0).click();
  await cell(b, 3).click();
  await cell(a, 1).click();
  await cell(b, 4).click();
  await cell(a, 2).click();
}

test('two players finish a game and start a rematch with O first', async ({ browser }) => {
  const { a, b, close } = await startPair(browser, 'rematch');

  try {
    await xWinsTopRow(a, b);
    await expect(a.getByText('You won!')).toBeVisible();
    await expect(b.getByText('You lost.')).toBeVisible();

    await a.getByRole('button', { name: 'Rematch' }).click();
    await expect(a.getByText('Rematch requested. Waiting for your opponent…')).toBeVisible();
    await expect(b.getByRole('button', { name: 'Accept rematch' })).toBeVisible();

    await b.getByRole('button', { name: 'Accept rematch' }).click();
    await expect(a.getByText("Opponent's turn")).toBeVisible();
    await expect(b.getByText('Your turn')).toBeVisible();
    await expect(cell(a, 0)).toBeDisabled();
    await expect(cell(b, 0)).toBeEnabled();
  } finally {
    await close();
  }
});

test('forfeit gives the opponent the point', async ({ browser }) => {
  const { a, b, close } = await startPair(browser, 'forfeit');

  try {
    await cell(a, 4).click();
    b.on('dialog', (dialog) => dialog.accept());
    await b.getByRole('button', { name: 'Forfeit match' }).click();

    await expect(a.getByText('Your opponent forfeited. You won!')).toBeVisible();
    await expect(b.getByText('You forfeited this match.')).toBeVisible();
  } finally {
    await close();
  }
});

test('a third person cannot join a full game', async ({ browser }) => {
  const { gameUrl, close } = await startPair(browser, 'full');

  const ctxC = await browser.newContext();
  await protectVercelPreview(ctxC)
  try {
    const c = await ctxC.newPage();
    await c.goto(gameUrl);
    await expect(c.getByRole('heading', { name: 'This game is full' })).toBeVisible();
  } finally {
    await ctxC.close();
    await close();
  }
});

test('state survives a page refresh mid-game', async ({ browser }) => {
  const { a, b, close } = await startPair(browser, 'refresh');

  try {
    await cell(a, 0).click();
    await cell(b, 4).click();
    await a.reload();

    await expect(cell(a, 0)).toHaveAttribute('aria-label', /, X$/);
    await expect(cell(a, 4)).toHaveAttribute('aria-label', /, O$/);
    await expect(a.getByText('Your turn')).toBeVisible();
  } finally {
    await close();
  }
});

test('many games at the same time', async ({ browser }) => {
  const games = Number(process.env.CONCURRENT_GAMES ?? 5);
  test.setTimeout(180_000);

  // Every game is 2 browser contexts, so keep this modest (roughly 10-20 games).
  // For anything bigger use the bot script in loadtest/bots.mjs.
  await Promise.all(
    Array.from({ length: games }, async (_, i) => {
      const { a, b, close } = await startPair(browser, `bulk${i}`);
      try {
        await xWinsTopRow(a, b);
        await expect(a.getByText('You won!')).toBeVisible();
        await expect(b.getByText('You lost.')).toBeVisible();
      } finally {
        await close();
      }
    })
  );
});