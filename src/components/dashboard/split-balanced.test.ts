import { describe, expect, it } from "vitest";
import { splitBalanced } from "./split-balanced";

const items = (...values: number[]) => values.map((cents) => ({ cents }));

describe("splitBalanced", () => {
  it("separa o item que sozinho vale metade", () => {
    expect(splitBalanced(items(50, 30, 20))).toEqual([items(50), items(30, 20)]);
  });

  it("equilibra a soma dos lados, não a quantidade", () => {
    expect(splitBalanced(items(31, 21, 21, 15))).toEqual([items(31, 21), items(21, 15)]);
  });

  it("nunca deixa um lado vazio quando há dois itens", () => {
    expect(splitBalanced(items(100, 1))).toEqual([items(100), items(1)]);
  });
});
