import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { undoAllImports } from "./helpers";

// Os testes deste arquivo dividem o banco e rodam em ordem.
test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await undoAllImports(page);
  await page.close();
});

test.beforeEach(async ({ page }) => {
  await page.goto("/importar");
});

test("importa o extrato OFX de exemplo", async ({ page }) => {
  await page.getByLabel("Arquivo do extrato").setInputFiles("examples/extrato-conta.ofx");
  await expect(page.getByText("14 transações lidas, de 02/03 a 24/03")).toBeVisible();
  await expect(page.getByLabel("De qual conta é este extrato?")).toHaveValue("Banco Modelo");

  await page.getByRole("button", { name: "Conferir transações" }).click();
  await page.getByRole("button", { name: "Importar 14 transações" }).click();
  await expect(page.getByRole("heading", { name: "14 transações importadas" })).toBeFocused();
});

test("não importa o mesmo arquivo duas vezes", async ({ page }) => {
  await page.getByLabel("Arquivo do extrato").setInputFiles("examples/extrato-conta.ofx");
  await page.getByRole("button", { name: "Conferir transações" }).click();

  const duplicates = page.getByRole("region", { name: "Já importadas" });
  await expect(duplicates.getByRole("checkbox", { checked: false })).toHaveCount(14);
  await expect(page.getByRole("button", { name: "Nenhuma transação marcada" })).toBeDisabled();
});

test("lê um CSV com problemas, explica cada um e importa o resto", async ({ page }) => {
  await page.getByLabel("Arquivo do extrato").setInputFiles("examples/extrato-com-erros.csv");

  await expect(page.getByLabel("O que é a coluna Histórico")).toHaveValue("description");
  await expect(page.getByText("Linha 8: “31/02/2026” não é uma data válida.")).toBeVisible();
  await expect(page.getByText("Linha 12: a descrição está vazia.")).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);

  await page.getByLabel("De qual conta é este extrato?").fill("Conta com erros");
  await page.getByRole("button", { name: "Conferir transações" }).click();
  await page.getByRole("checkbox", { name: /ALUGUEL GARAGEM/ }).uncheck();
  await page.getByRole("button", { name: "Importar 3 transações" }).click();
  await expect(page.getByRole("heading", { name: "3 transações importadas" })).toBeVisible();
});

test("trocar a coluna muda a leitura na hora", async ({ page }) => {
  await page.getByLabel("Arquivo do extrato").setInputFiles("examples/fatura-cartao.csv");
  await expect(page.getByText(/R\$\s888,00 em gastos e R\$\s0,00 em entradas/)).toBeVisible();

  await page.getByLabel(/É fatura de cartão/).uncheck();
  await expect(page.getByText(/R\$\s0,00 em gastos e R\$\s888,00 em entradas/)).toBeVisible();

  await page.getByLabel("O que é a coluna Portador").selectOption("amount");
  await expect(page.getByText("Nenhuma linha pôde ser lida com estas colunas.")).toBeVisible();
});

test("recusa um arquivo que não é extrato", async ({ page }) => {
  await page.getByLabel("Arquivo do extrato").setInputFiles({
    name: "receita.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bolo de cenoura"),
  });
  // O Next também usa role=alert para anunciar a troca de página.
  await expect(page.getByRole("alert").filter({ hasText: "receita.txt" })).toBeVisible();
});

test("desfaz uma importação", async ({ page }) => {
  const history = page.getByRole("region", { name: "Arquivos importados" });
  await expect(history.getByRole("listitem")).toHaveCount(2);

  await history.getByRole("button", { name: /extrato-com-erros/ }).click();
  await history.getByRole("button", { name: "Apagar 3 transações" }).click();
  await expect(history.getByRole("listitem")).toHaveCount(1);
});
