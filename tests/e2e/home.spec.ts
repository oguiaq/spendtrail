import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("responde quanto o mês custou, em português e em reais", async ({ page }) => {
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Março custou R\$\s2\.977,45$/);
  await expect(page.getByText("O que mais subiu foi mercado.")).toBeVisible();
});

test("filtra as compras pelo bloco escolhido, só com o teclado", async ({ page }) => {
  const list = page.getByRole("region");
  await expect(list.getByRole("listitem")).toHaveCount(14);

  const block = page.getByRole("button", { name: /^Lazer/ });
  await block.focus();
  await block.press("Enter");

  await expect(block).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Lazer" })).toBeInViewport();
  await expect(list.getByRole("listitem")).toHaveCount(2);

  await page.getByRole("button", { name: "Ver todas" }).press("Enter");
  await expect(list.getByRole("listitem")).toHaveCount(14);
});

test("mostra blocos com área proporcional ao gasto", async ({ page, isMobile }) => {
  test.skip(isMobile, "No celular, as faixas menores têm altura mínima para o toque.");
  const area = async (name: RegExp) => {
    const box = await page.getByRole("button", { name }).boundingBox();
    return (box?.width ?? 0) * (box?.height ?? 0);
  };
  // R$ 1.450,00 e R$ 151,70: a maior categoria e a menor.
  const ratio = (await area(/^Moradia/)) / (await area(/^Assinaturas/));
  expect(Math.abs(ratio / (145_000 / 15_170) - 1)).toBeLessThan(0.05);
});

test("cabe na tela sem rolagem horizontal", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("pula para o conteúdo pelo teclado", async ({ page }) => {
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
