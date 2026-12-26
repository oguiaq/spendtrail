import { expect, test } from "@playwright/test";
import { importExample, undoAllImports } from "./helpers";

test("importar, corrigir uma categoria e ver o painel mudar", async ({ page }) => {
  await undoAllImports(page);
  await page.goto("/painel");
  await expect(page.getByRole("heading", { name: "Falta só o extrato" })).toBeVisible();

  await importExample(page, "extrato-conta.ofx", "Conta corrente");
  await page.getByRole("link", { name: "Ver o painel" }).click();
  await expect(page.getByRole("heading", { name: /Março custou R\$\s2\.179,75/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Entradas, gastos e saldo" })).toContainText(
    /Entrou\s*R\$\s5\.380,00\s*Saiu\s*R\$\s2\.179,75\s*Sobrou\s*R\$\s3\.200,25/,
  );

  const map = page.getByRole("group", { name: "Gastos por categoria" });
  await expect(map.getByRole("button", { name: /Outros R\$\s64,30/ })).toBeVisible();
  await page.getByLabel("Categoria de LOJA DA ESQUINA & CIA").selectOption({ label: "Lazer" });
  await expect(map.getByRole("button", { name: /Lazer R\$\s64,30/ })).toBeVisible();
  await expect(map.getByRole("button", { name: /Outros/ })).toHaveCount(0);
  await page.reload();
  await expect(map.getByRole("button", { name: /Lazer R\$\s64,30/ })).toBeVisible();

  // A fatura do cartão soma com a conta, sem contar o pagamento dela de novo.
  await importExample(page, "fatura-cartao.csv", "Cartão");
  await page.goto("/painel?mes=2026-03");
  await expect(page.getByRole("heading", { name: /Março custou R\$\s3\.067,75/ })).toBeVisible();
});
