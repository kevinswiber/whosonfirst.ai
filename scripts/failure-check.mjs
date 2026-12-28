// Asks each advisory in the record of failures whether it still says what the
// record quotes, and, when asked, whether anything has been published that the
// record does not have.
//
//   npm run failures:check            every advisory in the record, again
//   npm run failures:check -- --new   the same, and then what is new
//
// `--new` adds to the check and never replaces it: a run that looks for new
// advisories has also asked the old ones.
//
// It reads each advisory as OSV serves it, as JSON, because the projects' own
// advisory pages refuse a request that is not a browser's. "Found" means the
// advisory has the passage today. Whether the passage supports the claim is for
// whoever reads it.
//
// What it does is in functions that take their data and their way of fetching,
// so that test/unit/failure-check.test.mjs can hand it answers OSV might give.
import { pathToFileURL } from "node:url";
import { alsoOnRecord, READ_ON } from "../src/data/failures/listed.ts";
import { failures } from "../src/data/failures/records.ts";
import { plain } from "./quote-text.mjs";

/**
 * The packages the record watches: what agents and MCP servers are built with.
 * A package added here is one whose advisories the record means to keep up with.
 */
export const WATCHED = [
  ["@modelcontextprotocol/sdk", "npm"],
  ["@modelcontextprotocol/client", "npm"],
  ["@modelcontextprotocol/server", "npm"],
  ["mcp", "PyPI"],
  ["rmcp", "crates.io"],
  ["github.com/modelcontextprotocol/go-sdk", "Go"],
  ["github.com/mark3labs/mcp-go", "Go"],
  ["fastmcp", "PyPI"],
  ["mcp-remote", "npm"],
  ["@cloudflare/workers-oauth-provider", "npm"],
  ["better-auth", "npm"],
];

const QUERY = "https://api.osv.dev/v1/query";
// More pages than any package has advisories to fill. A token that never stops
// coming is a fault to report, not a loop to stay in.
const MOST_PAGES = 50;

async function fetched(url, init) {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.json();
}

const day = (time) => (time ?? "").slice(0, 10);

/** What an advisory and a record of it have to agree on, whichever list it is in. */
function facts(entry, v, say) {
  say(
    day(v.published) === entry.publishedOn,
    `${entry.id} published ${entry.publishedOn}`,
  );
  say(
    (v.references ?? []).some((r) => r.url === entry.url),
    `${entry.id} address`,
  );
  if (entry.cve)
    say((v.aliases ?? []).includes(entry.cve), `${entry.id} is ${entry.cve}`);
}

/**
 * Every advisory in the record, asked again. Returns how many answers were not
 * as the record says.
 */
export async function verify({ record, get, log }) {
  let wrong = 0;
  const say = (ok, line) => {
    if (!ok) wrong++;
    log(`${ok ? "found  " : "MISSING"} ${line}`);
  };
  for (const f of record.failures)
    for (const a of f.advisories) {
      const v = await get(a.record);
      const text = plain(JSON.stringify(v));
      say(text.includes(plain(a.quote)), `${a.id} quote, under “${a.section}”`);
      facts(a, v, say);
      // A reader upgrades what `versions` names, so it names every package the
      // advisory lists as affected, and each version that fixes one.
      for (const affected of v.affected ?? []) {
        const name = affected.package?.name;
        if (name)
          say(a.versions.includes(name), `${a.id} versions name ${name}`);
        for (const range of affected.ranges ?? [])
          for (const event of range.events ?? [])
            if (event.fixed)
              say(
                a.versions.includes(event.fixed),
                `${a.id} versions name the fix ${event.fixed}`,
              );
      }
    }
  for (const g of record.alsoOnRecord)
    for (const e of g.entries) {
      const v = await get(e.record);
      say(v.summary === e.title, `${e.id} title`);
      facts(e, v, say);
    }
  return wrong;
}

/** Every advisory OSV has for a package, however many pages it takes to say so. */
async function advisoriesFor(name, ecosystem, get) {
  const all = [];
  let token;
  for (let page = 0; page < MOST_PAGES; page++) {
    const answer = await get(QUERY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package: { name, ecosystem },
        ...(token ? { page_token: token } : {}),
      }),
    });
    // A page can be empty and still name the next one.
    all.push(...(answer.vulns ?? []));
    token = answer.next_page_token;
    if (!token) return all;
  }
  throw new Error(`OSV kept naming another page for ${name}`);
}

/**
 * Advisories for the watched packages that the record does not have, published
 * on the day the record was read or after it. That day is included: the record
 * keeps a day and not a time, so an advisory published later on it would
 * otherwise never be listed. What was read that day is left out by its
 * identifier, as everything in the record is.
 */
export async function findNew({ record, get }) {
  const known = new Set([
    ...record.failures.flatMap((f) => f.advisories.map((a) => a.id)),
    ...record.alsoOnRecord.flatMap((g) => g.entries.map((e) => e.id)),
  ]);
  const seen = new Set();
  const fresh = [];
  for (const [name, ecosystem] of record.watched)
    for (const v of await advisoriesFor(name, ecosystem, get)) {
      if (seen.has(v.id) || known.has(v.id)) continue;
      // The same advisory under another database's identifier.
      if ((v.aliases ?? []).some((a) => known.has(a) || seen.has(a))) continue;
      seen.add(v.id);
      // One with no date is listed too: it cannot be shown to be old.
      if (!v.published || day(v.published) >= record.readOn)
        fresh.push(
          `${day(v.published) || "undated   "} ${v.id} ${name}: ${v.summary ?? ""}`,
        );
    }
  return fresh.sort();
}

/** The whole run. Returns the exit code. */
export async function run(
  args,
  {
    record = { failures, alsoOnRecord, readOn: READ_ON, watched: WATCHED },
    get = fetched,
    log = console.log,
    error = console.error,
  } = {},
) {
  const unknown = args.filter((a) => a !== "--new" && a !== "--");
  if (unknown.length) {
    error(`Not an option: ${unknown.join(" ")}. The one option is --new.`);
    return 2;
  }
  const wrong = await verify({ record, get, log });
  if (args.includes("--new")) {
    const fresh = await findNew({ record, get });
    log(
      fresh.length
        ? `\nPublished on or after ${record.readOn} and not in the record:\n${fresh.join("\n")}`
        : `\nNothing published on or after ${record.readOn} for the ${record.watched.length} packages watched that the record does not have.`,
    );
  }
  if (wrong) {
    error(`\n${wrong} not as the record says. Read the advisory again.`);
    return 1;
  }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  process.exitCode = await run(process.argv.slice(2));
