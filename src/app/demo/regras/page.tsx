import type { Metadata } from "next";
import { RulesView } from "@/components/rules/rules-view";

export const metadata: Metadata = { title: "Regras" };

export default function DemoRulesPage() {
  return <RulesView />;
}
