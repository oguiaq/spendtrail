import { expect, test } from "@playwright/test";
import { importExample, undoAllImports } from "./helpers";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await undoAllImports(page);
  await importExample(page, "extrato-conta.ofx", "Conta corrente");
  await page.close();
});

test("filtra por texto, mês e categoria, e guarda os filtros no endereço", async ({ page }) => {
  await page.goto("/transacoes");
  const items = page.getByRole("main").getByRole("listitem");
  await expect(items).toHaveCount(14);

  await page.getByLabel("Buscar").fill("pao padaria");
  await expect(items).toHaveCount(2);
  await page.reload();
  await expect(page.getByLabel("Buscar")).toHaveValue("pao padaria");
  await expect(items).toHaveCount(2);

  await page
    .getByRole("combobox", { name: "Categoria", exact: true })
    .selectOption({ label: "Saúde" });
  await expect(page.getByText("Nenhuma transação com esses filtros.")).toBeVisible();
  await page.getByLabel("Buscar").fill("");
  await expect(items).toHaveCount(2);
});

test("não conta o pagamento da fatura, até o usuário pedir", async ({ page }) => {
  await page.goto("/transacoes");
  await expect(page.getByText(/R\$\s2\.179,75 em gastos/)).toBeVisible();
  await page.getByRole("button", { name: /Voltar a contar PAGAMENTO DE FATURA/ }).click();
  await expect(page.getByText(/R\$\s2\.992,15 em gastos/)).toBeVisible();
  await page.getByRole("button", { name: /Ignorar PAGAMENTO DE FATURA/ }).click();
  await expect(page.getByText(/R\$\s2\.179,75 em gastos/)).toBeVisible();
});

test("corrigir uma categoria cria uma regra que vale na próxima importação", async ({ page }) => {
  await page.goto("/transacoes");
  await page.getByLabel("Categoria de LOJA DA ESQUINA & CIA").selectOption({ label: "Lazer" });

  const offer = page.getByRole("form", { name: "Criar regra" });
  await expect(offer.getByRole("textbox")).toHaveValue("loja da esquina");
  await offer.getByRole("textbox").fill("outra coisa");
  await expect(offer.getByRole("button", { name: "Criar regra" })).toBeDisabled();
  await offer.getByRole("textbox").fill("esquina");
  await offer.getByRole("button", { name: "Criar regra" }).click();
  await expect(offer).toHaveCount(0);

  await page.goto("/regras");
  await page.getByLabel("Teste uma descrição do seu extrato").fill("BAR ESQUINA MERCADO");
  await expect(page.getByText("Pela palavra “esquina”, de uma regra sua.")).toBeVisible();

  await page.getByRole("button", { name: "Apagar a regra esquina" }).click();
  await expect(page.getByText("Pela palavra “mercado”, de uma regra pronta.")).toBeVisible();
});
