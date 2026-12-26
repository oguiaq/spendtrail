import { expect, it } from "vitest";
import { isDemoOnly } from "./mode";

const DATABASE_URL = "postgresql://localhost/spendtrail";

it("só libera dados reais com um banco configurado e fora da Vercel", () => {
  expect(isDemoOnly({ DATABASE_URL })).toBe(false);
});

it.each([
  ["não há banco", {}],
  ["DEMO_ONLY está ligado", { DATABASE_URL, DEMO_ONLY: "true" }],
  ["o app está na Vercel", { DATABASE_URL, VERCEL: "1" }],
])("fica só na demonstração quando %s", (_case, env) => {
  expect(isDemoOnly(env)).toBe(true);
});
