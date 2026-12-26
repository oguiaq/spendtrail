import { type DemoState, INITIAL_DEMO_STATE } from "./demo-state";

const STORAGE_KEY = "spendtrail-demo";

/**
 * Guarda a demonstração na aba do navegador: sobrevive a recarregar a página e
 * some ao fechar. Nada é enviado ao servidor.
 */
let state: DemoState | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as DemoState;
  } catch {
    // Armazenamento bloqueado ou estragado: a demonstração começa do zero.
  }
  return INITIAL_DEMO_STATE;
}

export const demoStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => (state ??= read()),
  getOnServer: () => INITIAL_DEMO_STATE,
  set(next: DemoState) {
    state = next;
    try {
      if (next === INITIAL_DEMO_STATE) sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Sem armazenamento, as mudanças valem até recarregar a página.
    }
    for (const listener of listeners) listener();
  },
};
