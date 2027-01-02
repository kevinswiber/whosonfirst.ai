import type { HistoryEvent } from "../../lib/history.ts";
import { events as november2026 } from "./2026-11.ts";
import { events as december2026 } from "./2026-12.ts";
import { events as january2027 } from "./2027-01.ts";

/**
 * The whole log, oldest file first. A new month gets a file of its own, named
 * for the month its events were recorded in, and is added at the end here.
 */
export const history: HistoryEvent[] = [
  ...november2026,
  ...december2026,
  ...january2027,
];
