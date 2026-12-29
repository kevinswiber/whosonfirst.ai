/**
 * Types for the record of failures under /failures/: checks that real code
 * skipped, each with the advisories that say so.
 *
 * A failure is named for the check, not for one advisory, because the same
 * check has been skipped in more than one codebase. Nothing here is written
 * from memory: an advisory's words are copied from it, and
 * `npm run failures:check` asks each one whether it still has them.
 */
import type { CheckQuestion, Exhibit } from "../learn/types";

/** Who was meant to make the check. */
export type Owner = "client" | "server" | "authorization-server" | "proxy";

export const OWNER_WORD: Record<Owner, string> = {
  client: "The client",
  server: "The MCP server",
  "authorization-server": "The authorization server",
  proxy: "A proxy in between",
};

/** One published advisory. Every field is as the advisory states it. */
export interface Advisory {
  /** The GitHub advisory's identifier. */
  id: string;
  cve?: string;
  /** The project, as a reader would name it. */
  project: string;
  /** The day the advisory was published. */
  publishedOn: string;
  /** The project's own page for the advisory. */
  url: string;
  /**
   * The same advisory as OSV serves it, as JSON. It is what the check fetches:
   * the project's page refuses a request that is not a browser's.
   */
  record: string;
  /**
   * Affected and fixed versions, in the advisory's own terms. Each package's
   * name is in code marks, followed by its range and "fixed in" its fix:
   * `npm run failures:check` reads it that way.
   */
  versions: string;
  /** The heading the passage is under. */
  section: string;
  /** A passage copied from the advisory that carries the claim. */
  quote: string;
  /**
   * What a reader still has to do after upgrading, where the advisory says
   * upgrading is not enough. `steps` has every case and setting the advisory
   * names, one entry each, since a reader acts on this list and on nothing
   * else. `lead` is a sentence before them. md-lite.
   */
  afterUpgrade?: { lead?: string; steps: string[] };
}

/** The rule the check comes from, and the day it became one. */
export interface Rule {
  /** The requirement, in the document's own words. */
  quote: string;
  /** The document and section, as a reader would cite it. */
  source: string;
  url: string;
  /** The revision or publication that first carried it, and its date. */
  since: string;
}

export interface Failure {
  slug: string;
  /** What went wrong, in plain words. It is the page's heading. */
  title: string;
  /** A few words, for the record's table. */
  short: string;
  /** One sentence: what happened, to whom. */
  summary: string;
  owner: Owner;
  /** The check, as an instruction to whoever owns it. */
  check: string;
  /** Where the check belongs on a flow's diagram: the flow and its steps. */
  at: { flow: string; steps: number[]; note: string };
  /**
   * What the owner of the check has in front of it at the moment it should
   * have refused. The page opens with these, before any explanation.
   */
  evidence: { intro: string; exhibits: Exhibit[] };
  /** One question, asked of the evidence, before the account. */
  question: CheckQuestion;
  /** What happened, a message at a time. md-lite, one entry a step. */
  happened: string[];
  /** Why nothing looked wrong. md-lite. */
  silent: string;
  /**
   * The same moment with the check made: what the owner compares, and what it
   * does when the two differ. A failure is shown beside the working version.
   */
  withCheck: { intro: string; exhibits: Exhibit[]; after: string };
  rules: Rule[];
  advisories: Advisory[];
  /** What to do, for someone who runs the affected code. md-lite, one a line. */
  todo: string[];
  /** Where the site covers the working version. */
  deeper: { href: string; label: string }[];
}
