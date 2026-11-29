import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.BASE_URL ?? 'http://localhost:3000'
const productionURL = process.env.PRODUCTION_URL

if (process.env.CI && !process.env.BASE_URL) {
  throw new Error('BASE_URL must be set in CI to the Vercel Preview deployment URL.')
}

function getHostname(value: string) {
  const hostname = new URL(
    value.includes('://') ? value : `https://${value}`,
  ).hostname
  return hostname.replace(/^www\./, '')
}

if (productionURL) {
  const targetHost = getHostname(baseURL)
  const productionHost = getHostname(productionURL)
  if (targetHost === productionHost) {
    throw new Error(
      `Refusing to run Playwright against production (${productionURL}). Set BASE_URL to a local or Preview deployment.`,
    )
  }
} else if (!['localhost', '127.0.0.1'].includes(getHostname(baseURL))) {
  throw new Error(
    'PRODUCTION_URL must be set when running Playwright against a remote BASE_URL so production can be excluded.',
  )
}

const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }]],
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL,
    trace: 'on-first-retry',
    ...(
      bypassSecret
        ? {
            extraHTTPHeaders: {
              'x-vercel-protection-bypass': bypassSecret,
              'x-vercel-set-bypass-cookie': 'true',
            },
          }
        : {}
    ),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: 'npm run dev -- --hostname 127.0.0.1',
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      }),
})
