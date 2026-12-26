import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const url = (port: number) => `http://127.0.0.1:${port}`;

const DEMO_PORT = 3100;
const desktop = { name: "computador", port: 3101, use: devices["Desktop Chrome"] };
const mobile = { name: "celular", port: 3102, use: devices["Pixel 7"] };

/**
 * Testa o build de produção nos dois modos. Cada aparelho tem o próprio banco,
 * vazio e em memória, para um não ver as transações do outro.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "on-first-retry",
    actionTimeout: 10_000,
  },
  projects: [desktop, mobile].flatMap(({ name, port, use }) => [
    { name: `demo-${name}`, testDir: "./tests/e2e/demo", use: { ...use, baseURL: url(DEMO_PORT) } },
    {
      name: `local-${name}`,
      testDir: "./tests/e2e/local",
      // Um arquivo por vez: eles usam o mesmo banco.
      fullyParallel: false,
      workers: 1,
      use: { ...use, baseURL: url(port) },
    },
  ]),
  webServer: [
    {
      command: `npm run start -- --port ${DEMO_PORT}`,
      env: { DEMO_ONLY: "true" },
      url: url(DEMO_PORT),
      reuseExistingServer: false,
    },
    ...[desktop, mobile].map(({ port }) => ({
      command: `node scripts/local.mjs start --memory --port ${port}`,
      env: { DEMO_ONLY: "" },
      url: url(port),
      reuseExistingServer: false,
    })),
  ],
});
