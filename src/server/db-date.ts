/** O Prisma representa a coluna DATE como meia-noite em UTC. Só estas funções lidam com isso. */
export const toDbDate = (date: string): Date => new Date(`${date}T00:00:00Z`);
export const fromDbDate = (date: Date): string => date.toISOString().slice(0, 10);
