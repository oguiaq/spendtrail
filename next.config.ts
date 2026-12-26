import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só a imagem Docker usa o servidor enxuto; `next start` não funciona com ele.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  poweredByHeader: false,
};

export default nextConfig;
