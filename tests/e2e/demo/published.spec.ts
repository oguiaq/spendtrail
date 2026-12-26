import { expect, test } from "@playwright/test";

test("a versão publicada não abre a importação", async ({ page }) => {
  await page.goto("/importar");
  await expect(page).toHaveURL("/");
  await expect(page.getByLabel("Arquivo do extrato")).toHaveCount(0);
});
