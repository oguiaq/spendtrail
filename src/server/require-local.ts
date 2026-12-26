import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isDemoOnly } from "./mode";

/**
 * Volta para a tela inicial na versão publicada. O Next monta o layout e a
 * página ao mesmo tempo, então os dois precisam chamar esta função antes do banco.
 */
export async function requireLocal() {
  await connection();
  if (isDemoOnly()) redirect("/");
}
