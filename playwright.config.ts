import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 3100);
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

// Roda contra o build de produção: execute `pnpm build` antes de `pnpm test:e2e`.
// NEXT_PUBLIC_SAAS_URL precisa estar definida no build para os testes de /entrar.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    locale: 'pt-BR',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: executablePath ? { executablePath } : {} } },
    // Opcional: requer `pnpm exec playwright install firefox` e um ambiente onde ele inicie.
    ...(process.env.E2E_FIREFOX === '1' ? [{ name: 'firefox', use: { ...devices['Desktop Firefox'] } }] : []),
  ],
  webServer: {
    command: `pnpm start --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: true,
    env: { RESEND_API_KEY: '', CONTACT_FROM_EMAIL: '', CONTACT_TO_EMAIL: '' },
  },
});
