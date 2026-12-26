/**
 * PostgreSQL embutido (PGlite): roda dentro do Node, sem Docker nem instalação.
 * Serve para usar o app no próprio computador e para os testes.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer().once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/**
 * Roda uma ferramenta instalada no projeto com este mesmo Node. Chamar o
 * arquivo direto evita diferenças entre os terminais do Windows e do Linux.
 */
export function runTool(name, args, env = {}) {
  const require = createRequire(import.meta.url);
  const manifest = require.resolve(`${name}/package.json`);
  const file = join(dirname(manifest), require(manifest).bin[name]);
  return spawn(process.execPath, [file, ...args], {
    stdio: ["ignore", "inherit", "inherit"],
    env: { ...process.env, ...env },
  });
}

/** Sem `dataDir`, os dados ficam na memória e somem no fim. */
export async function startPostgres({ dataDir } = {}) {
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const db = await PGlite.create(dataDir);
  const port = await freePort();
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`;

  return {
    url,
    /** Cria ou atualiza as tabelas. */
    migrate: async () => {
      const [code] = await once(
        runTool("prisma", ["migrate", "deploy"], { DATABASE_URL: url }),
        "exit",
      );
      if (code !== 0) throw new Error("As migrações falharam. Veja a mensagem acima.");
    },
    stop: async () => {
      await server.stop();
      await db.close();
    },
  };
}
