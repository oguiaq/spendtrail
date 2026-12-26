"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CATEGORIES, type Category } from "@/core/categories";
import { type KeywordRule, normalizeKeyword } from "@/core/categorize/rules";
import { type ActionResult, runAction } from "@/server/action";
import { getDb } from "@/server/db";
import { addRule, removeRule, setCategory, setIgnored } from "@/server/ledger";

const idSchema = z.string().min(1);
const categorySchema = z.enum(CATEGORIES);
const ruleSchema = z.object({
  keyword: z.string().max(100).transform(normalizeKeyword).pipe(z.string().min(2)),
  category: categorySchema,
});

const refresh = () => revalidatePath("/", "layout");

export async function setCategoryAction(id: string, category: Category): Promise<ActionResult> {
  return runAction(async () => {
    await setCategory(getDb(), idSchema.parse(id), categorySchema.parse(category));
    refresh();
    return {};
  });
}

export async function setIgnoredAction(id: string, ignored: boolean): Promise<ActionResult> {
  return runAction(async () => {
    await setIgnored(getDb(), idSchema.parse(id), z.boolean().parse(ignored));
    refresh();
    return {};
  });
}

export async function addRuleAction(
  rule: KeywordRule,
  applyToExisting: boolean,
): Promise<ActionResult<{ updatedCount: number }>> {
  return runAction(async () => {
    const parsed = ruleSchema.parse(rule);
    const result = await addRule(getDb(), parsed, z.boolean().parse(applyToExisting));
    refresh();
    return result;
  });
}

export async function removeRuleAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await removeRule(getDb(), idSchema.parse(id));
    refresh();
    return {};
  });
}
