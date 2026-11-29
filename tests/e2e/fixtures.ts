import { test as base, expect, type BrowserContext } from '@playwright/test'

export async function protectVercelPreview(context: BrowserContext) {
  const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  if (!bypassSecret) return

  const previewOrigin = new URL(
    process.env.BASE_URL ?? 'http://localhost:3000',
  ).origin

  await context.route('**/*', async (route) => {
    const headers = route.request().headers()
    const requestOrigin = new URL(route.request().url()).origin

    // Keep Vercel's deployment bypass headers off Supabase and other origins.
    if (requestOrigin !== previewOrigin) {
      delete headers['x-vercel-protection-bypass']
      delete headers['x-vercel-set-bypass-cookie']
    }

    await route.continue({ headers })
  })
}

export const test = base.extend({
  context: async ({ context }, use) => {
    await protectVercelPreview(context)
    await use(context)
  },
})

export { expect }
