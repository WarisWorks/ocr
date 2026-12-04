export function recoverMissedLines<T extends { text: string; blocks?: unknown }>(
  worker: {
    recognize: (...args: never[]) => Promise<unknown>;
    setParameters: (params: Record<string, string>) => Promise<unknown>;
  },
  image: unknown,
  data: T,
  options: { restorePsm: string | number },
): Promise<T & { recoveredLines?: number }>;
