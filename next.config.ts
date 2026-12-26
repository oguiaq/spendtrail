import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só a imagem Docker usa o servidor enxuto; `next start` não funciona com ele.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  poweredByHeader: false,
  // Evita que o `next dev` crie arquivos de instruções na raiz do projeto.
  agentRules: false,
};

export default nextConfig;
