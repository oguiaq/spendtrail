"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { EntryStatus } from "@/core/import/plan";
import { MAX_CENTS } from "@/core/money/money";
import { type ActionResult, runAction } from "@/server/action";
import { getDb } from "@/server/db";
import { checkImport, saveImport, undoImport } from "@/server/imports";

// O navegador já leu o arquivo, mas o servidor não confia no que recebe.
const entrySchema = z.object({
  line: z.int().positive(),
  date: z.iso.date(),
  description: z.string().trim().min(1).max(500),
  amountCents: z.int().min(-MAX_CENTS).max(MAX_CENTS),
  externalId: z.string().max(255).optional(),
});

const checkSchema = z.object({
  accountName: z.string().trim().min(1).max(60),
  entries: z.array(entrySchema).min(1).max(20_000),
});

const saveSchema = checkSchema.extend({
  fileName: z.string().max(255),
  format: z.string().max(20),
  chosen: z.array(z.int().nonnegative()).min(1),
});

export async function checkImportAction(
  input: z.input<typeof checkSchema>,
): Promise<ActionResult<{ statuses: EntryStatus[] }>> {
  return runAction(async () => {
    const { accountName, entries } = checkSchema.parse(input);
    const plan = await checkImport(getDb(), accountName, entries);
    return { statuses: plan.map(({ status }) => status) };
  });
}

export async function saveImportAction(
  input: z.input<typeof saveSchema>,
): Promise<ActionResult<{ importedCount: number; lastDate: string }>> {
  return runAction(async () => {
    const result = await saveImport(getDb(), saveSchema.parse(input));
    revalidatePath("/", "layout");
    return result;
  });
}

export async function undoImportAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await undoImport(getDb(), z.string().min(1).parse(id));
    revalidatePath("/", "layout");
    return {};
  });
}
