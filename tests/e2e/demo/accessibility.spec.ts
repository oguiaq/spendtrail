import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PATHS = ["/", "/demo", "/demo/transacoes", "/demo/regras"];

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of PATHS) {
    test(`${path} passa no axe com tema ${colorScheme}`, async ({ page }) => {
      // Sem animação: o axe mediria o contraste no meio da troca de cor.
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
    });
  }
}
