import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

/** Trois largeurs de référence : mobile, tablette, desktop. */
const widths = [
  { name: 'mobile-375', width: 375, height: 800, mobile: true },
  { name: 'tablette-768', width: 768, height: 1024, mobile: false },
  { name: 'desktop-1280', width: 1280, height: 800, mobile: false },
];

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
    reducedMotion: 'reduce', // pas de transitions en cours pendant les mesures de contraste
  },
  projects: widths.map((w) => ({
    name: w.name,
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: w.width, height: w.height },
      hasTouch: w.mobile,
      // En local derrière un proxy d'entreprise : PW_CHANNEL=msedge utilise le navigateur installé
      ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    },
  })),
  webServer: {
    // Build avec les brouillons (les articles d'exemple en sont) + index Pagefind, puis aperçu
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { INCLUDE_DRAFTS: 'true' },
  },
});
