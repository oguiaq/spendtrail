import { expect, it } from "vitest";
import { decodeStatement } from "./decode";

it.each([
  ["UTF-8", new TextEncoder().encode("PÃO DE AÇÚCAR")],
  [
    "UTF-8 com BOM",
    new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("PÃO DE AÇÚCAR")]),
  ],
  ["Latin-1", Uint8Array.from(Buffer.from("PÃO DE AÇÚCAR", "latin1"))],
])("lê acentos em %s", (_name, bytes) => {
  expect(decodeStatement(bytes)).toBe("PÃO DE AÇÚCAR");
});
