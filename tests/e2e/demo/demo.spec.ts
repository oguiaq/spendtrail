import { expect, test } from "@playwright/test";

test("filtra o painel pela categoria, só com o teclado", async ({ page }) => {
  await page.goto("/demo");
  const block = page.getByRole("button", { name: /^Lazer/ });
  await block.focus();
  await block.press("Enter");

  await expect(block).toHaveAttribute("aria-pressed", "true");
  const list = page.getByRole("region", { name: "Lazer", exact: true });
  await expect(list).toBeInViewport();
  await expect(list.getByRole("listitem")).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Lazer nos últimos meses" })).toBeVisible();

  await page.getByRole("button", { name: "Ver todas" }).press("Enter");
  await expect(block).toHaveAttribute("aria-pressed", "false");
});

test("troca de mês e volta pelo botão do navegador", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Mês anterior" }).click();
  await expect(page.getByRole("heading", { name: /^Fevereiro custou/ })).toBeVisible();
  await expect(page).toHaveURL(/mes=2026-02/);

  await page.goBack();
  await expect(page.getByRole("heading", { name: /^Março custou/ })).toBeVisible();

  await page.getByLabel("Mês", { exact: true }).selectOption("2025-10");
  await expect(page.getByText("Ainda não há mês anterior para comparar.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mês anterior" })).toBeDisabled();
});

test("mostra blocos com área proporcional ao gasto", async ({ page, isMobile }) => {
  test.skip(isMobile, "No celular, as faixas menores têm altura mínima para o toque.");
  await page.goto("/demo");
  const blocks = page.getByRole("group", { name: "Gastos por categoria" }).getByRole("button");
  const measures = await blocks.evaluateAll((buttons) =>
    buttons.map((button) => {
      const { width, height } = button.getBoundingClientRect();
      const [reais, cents] = /R\$\s([\d.]+),(\d\d)/.exec(button.textContent)?.slice(1) ?? [];
      return (width * height) / Number(`${reais?.replace(".", "")}${cents}`);
    }),
  );
  expect(measures).toHaveLength(7);
  // A área de cada real é a mesma em todos os blocos, com folga para os vãos de 4 px.
  expect(Math.max(...measures) / Math.min(...measures)).toBeLessThan(1.12);
});

test("aplica uma regra às compras parecidas e guarda até o usuário desfazer", async ({ page }) => {
  await page.goto("/demo/transacoes?busca=esquina");
  const lazer = page.getByRole("main").getByRole("combobox", { name: /LOJA DA ESQUINA/ });
  await expect(lazer).toHaveCount(6);

  await lazer.first().selectOption({ label: "Lazer" });
  await page.getByLabel("Mudar também as outras 5 compras parecidas").check();
  await page.getByRole("button", { name: "Criar regra" }).click();
  await expect(page.getByRole("form", { name: "Criar regra" })).toHaveCount(0);

  await page.reload();
  for (const select of await lazer.all()) await expect(select).toHaveValue("LAZER");

  await page.getByRole("button", { name: "Desfazer minhas mudanças" }).click();
  for (const select of await lazer.all()) await expect(select).toHaveValue("OUTROS");
});
