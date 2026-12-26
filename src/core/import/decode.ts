/**
 * Transforma os bytes do arquivo em texto. Bancos brasileiros usam UTF-8 ou
 * Latin-1, e o cabeçalho do OFX nem sempre diz a verdade. Texto em Latin-1 com
 * acento quase nunca é UTF-8 válido, então basta tentar UTF-8 primeiro.
 */
export function decodeStatement(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // windows-1252 contém o Latin-1 e também aspas curvas e travessões.
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
