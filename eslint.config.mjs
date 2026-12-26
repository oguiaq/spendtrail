import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  prettier,
  {
    // Protege a arquitetura: o núcleo são funções puras e não conhece
    // interface, framework nem banco de dados.
    files: ["src/core/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "react",
                "react-dom",
                "react/*",
                "next",
                "next/*",
                "@prisma/*",
                "@/app/*",
                "@/components/*",
                "@/demo/*",
                "@/generated/*",
                "@/server/*",
              ],
              message: "src/core não pode depender de interface, framework ou banco de dados.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "coverage/**",
    "next-env.d.ts",
    "playwright-report/**",
    "src/generated/**",
    "test-results/**",
  ]),
]);
