import { z } from "zod";

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; message: string };

/**
 * Executa uma ação do servidor e troca falhas inesperadas por uma mensagem que
 * ajuda. O erro original fica só no terminal.
 */
export async function runAction<T extends object>(
  action: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, ...(await action()) };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { ok: false, message: "Os dados enviados estão incompletos. Recarregue a página." };
    }
    console.error(error);
    return {
      ok: false,
      message: "O banco de dados não respondeu, e nada foi alterado. Confira se ele está ligado.",
    };
  }
}
