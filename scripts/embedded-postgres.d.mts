import type { ChildProcess } from "node:child_process";

export function runTool(name: string, args: string[], env?: Record<string, string>): ChildProcess;

export function startPostgres(options?: { dataDir?: string }): Promise<{
  url: string;
  migrate: () => Promise<void>;
  stop: () => Promise<void>;
}>;
