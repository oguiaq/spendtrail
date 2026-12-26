import { expect, type Page } from "@playwright/test";

/** Desfaz todas as importações, para cada arquivo de teste começar do zero. */
export async function undoAllImports(page: Page) {
  await page.goto("/importar");
  const undo = page.getByRole("button", { name: /^Desfazer a importação/ });
  for (let left = await undo.count(); left > 0; left--) {
    await undo.first().click();
    await page.getByRole("button", { name: /^Apagar/ }).click();
    await expect(undo).toHaveCount(left - 1);
  }
}

export async function importExample(page: Page, fileName: string, accountName: string) {
  await page.goto("/importar");
  await page.getByLabel("Arquivo do extrato").setInputFiles(`examples/${fileName}`);
  await page.getByLabel("De qual conta é este extrato?").fill(accountName);
  await page.getByRole("button", { name: "Conferir transações" }).click();
  await page.getByRole("button", { name: /^Importar \d+ transaç/ }).click();
  await expect(page.getByRole("heading", { name: /importadas?$/ })).toBeVisible();
}
