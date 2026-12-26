/**
 * Abre o app com o PostgreSQL embutido: um comando só, sem Docker.
 *
 *   node scripts/local.mjs dev                      guarda os dados em .data/
 *   node scripts/local.mjs start --memory --port 3101   dados somem ao fechar
 */
import { parseArgs } from "node:util";
import { runTool, startPostgres } from "./embedded-postgres.mjs";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    memory: { type: "boolean", default: false },
    port: { type: "string", default: "3000" },
  },
});

const postgres = await startPostgres(values.memory ? {} : { dataDir: ".data/postgres" });
await postgres.migrate();

const app = runTool(
  "next",
  [positionals[0] ?? "dev", "--hostname", "127.0.0.1", "--port", values.port],
  { DATABASE_URL: postgres.url },
);

// Ctrl+C chega aos dois processos. Este espera o app sair para fechar o banco.
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
app.on("exit", async (code) => {
  await postgres.stop();
  process.exit(code ?? 0);
});
