/**
 * The record of failures: what is written up, what else is on the record, and
 * what a reader sees when a check works and they are the one refused.
 */
import { must } from "../../lib/must";
import { failures } from "./records";
import type { Failure } from "./types";

export type { Listed, ListedGroup, Refusal } from "./listed";
export { alsoOnRecord, READ_ON, refusals } from "./listed";
export type { Advisory, Failure, Owner, Rule } from "./types";
export { OWNER_WORD } from "./types";
export { failures };

export function failure(slug: string): Failure {
  return must(
    failures.find((f) => f.slug === slug),
    `failure "${slug}" in data/failures/records.ts`,
  );
}

/** Advisories written up whose own text says upgrading is not enough. */
export function needMoreThanUpgrade(): { needs: number; of: number } {
  const all = failures.flatMap((f) => f.advisories);
  return { needs: all.filter((a) => a.afterUpgrade).length, of: all.length };
}
