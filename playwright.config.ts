import { defineConfig } from '@playwright/test';
const dev = process.env.TEST_DEV === '1';
const port = dev ? 4394 : 4393;
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir: './e2e',
  outputDir: '.playwright-results',
  updateSnapshots: 'none',
  snapshotPathTemplate:
    '{testDir}/snapshots/{testFilePath}/{platform}/{arg}{ext}',
  timeout: 60000,
  workers: 2,
  use: { baseURL, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  webServer: {
    command:
      (dev
        ? 'npm run dev'
        : (process.env.TEST_BUILT ? '' : 'npm run build && ') +
          'npm run preview') +
      ' -- --host 127.0.0.1 --port ' +
      port,
    url: baseURL + '/formation-ia/',
    timeout: 180000,
    reuseExistingServer: false,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
