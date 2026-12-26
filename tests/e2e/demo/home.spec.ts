import { expect, test } from "@playwright/test";

test("explica o app e leva à demonstração", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Seu extrato, só que dá para entender.",
  );
  await expect(page.getByRole("link", { name: "Importar meu extrato" })).toHaveCount(0);

  await page.getByRole("link", { name: "Ver a demonstração" }).click();
  await expect(page.getByRole("heading", { name: /^Março custou/ })).toBeVisible();
});

test("a trilha da abertura termina no total da demonstração", async ({ page }) => {
  await page.goto("/demo");
  const title = await page.getByRole("heading", { level: 1 }).innerText();
  const total = title.replace(/\s+/g, " ").replace("Março custou ", "");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByText(total, { exact: true })).toBeVisible();
});

test("pula para o conteúdo pelo teclado", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

for (const path of ["/", "/demo", "/demo/transacoes", "/demo/regras"]) {
  test(`${path} cabe na tela sem rolagem horizontal`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
