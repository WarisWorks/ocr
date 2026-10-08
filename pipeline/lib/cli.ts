/**
 * Small helpers shared by the CLIs: a top-level runner that turns thrown errors
 * (config problems, API failures) into a clean message + non-zero exit instead
 * of an unhandled-rejection stack dump.
 */

import { ConfigError } from "./config";
import { log } from "./log";

export async function runCli(main: () => Promise<void>): Promise<void> {
  try {
    await main();
  } catch (err) {
    if (err instanceof ConfigError) {
      log.error(err.message);
    } else {
      log.error(err instanceof Error ? (err.stack ?? err.message) : String(err));
    }
    process.exit(1);
  }
}

/** Parse `--year 1990` style ints, returning undefined for missing/invalid. */
export function intFlag(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) ? n : undefined;
}
