/**
 * O app não tem login. Por isso a versão publicada só mostra a demonstração, e
 * o uso com dados reais exige um banco no próprio computador.
 *
 * A trava é segura por padrão: sem banco configurado, ou na Vercel, só existe a
 * demonstração. `DEMO_ONLY=true` força o mesmo em qualquer outro lugar.
 */
export function isDemoOnly(env: Record<string, string | undefined> = process.env): boolean {
  return env.DEMO_ONLY === "true" || Boolean(env.VERCEL) || !env.DATABASE_URL;
}
