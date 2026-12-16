import { defineConfig } from '@playwright/test'

const frameworks = { react: 4173, vue: 4174 }
const browsers = ['chromium', 'webkit'] as const
const url = (port: number) => `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: {
    viewport: { width: 1100, height: 850 },
  },
  projects: Object.entries(frameworks).flatMap(([framework, port]) =>
    browsers.map(browserName => ({
      name: `${framework}-${browserName}`,
      use: { baseURL: url(port), browserName },
    })),
  ),
  webServer: Object.entries(frameworks).map(([framework, port]) => ({
    command: `pnpm dev:${framework} --host 127.0.0.1 --port ${port} --strictPort`,
    url: url(port),
  })),
})
