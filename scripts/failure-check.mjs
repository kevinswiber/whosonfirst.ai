// Asks each advisory in the record of failures whether it still says what the
// record quotes, and whether anything new has been published since the record
// was last read.
// Run with `npm run failures:check`. `-- --new` only lists what is new, and
// `-- --quotes` only checks what is quoted.
//
// It reads each advisory as OSV serves it, as JSON, because the projects' own
// advisory pages refuse a request that is not a browser's. "Found" means the
// advisory has the passage today. Whether the passage supports the claim is for
// whoever reads it.
import { alsoOnRecord, READ_ON } from "../src/data/failures/listed.ts";
import { failures } from "../src/data/failures/records.ts";
import { plain } from "./quote-text.mjs";

const args = process.argv.slice(2);
const only = (flag) =>
  !args.some((a) => a.startsWith("--")) || args.includes(flag);

/**
 * The packages the record watches: what agents and MCP servers are built with.
 * A package added here is one whose advisories the record means to keep up with.
 */
const WATCHED = [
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

const get = async (url, init) => {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.json();
};

let wrong = 0;
const say = (ok, line) => {
  if (!ok) wrong++;
  console.log(`${ok ? "found  " : "MISSING"} ${line}`);
};

if (only("--quotes")) {
  for (const f of failures)
    for (const a of f.advisories) {
      const v = await get(a.record);
      const text = plain(JSON.stringify(v));
      say(text.includes(plain(a.quote)), `${a.id} quote, under “${a.section}”`);
      say(
        v.published.startsWith(a.publishedOn),
        `${a.id} published ${a.publishedOn}`,
      );
      say(
        v.references.some((r) => r.url === a.url),
        `${a.id} address`,
      );
      if (a.cve) say((v.aliases ?? []).includes(a.cve), `${a.id} is ${a.cve}`);
    }
  for (const g of alsoOnRecord)
    for (const e of g.entries) {
      const v = await get(e.record);
      say(v.summary === e.title, `${e.id} title`);
      say(
        v.published.startsWith(e.publishedOn),
        `${e.id} published ${e.publishedOn}`,
      );
      say(
        v.references.some((r) => r.url === e.url),
        `${e.id} address`,
      );
      if (e.cve) say((v.aliases ?? []).includes(e.cve), `${e.id} is ${e.cve}`);
    }
}

if (only("--new")) {
  const known = new Set([
    ...failures.flatMap((f) => f.advisories.map((a) => a.id)),
    ...alsoOnRecord.flatMap((g) => g.entries.map((e) => e.id)),
  ]);
  const seen = new Set();
  const fresh = [];
  for (const [name, ecosystem] of WATCHED) {
    const { vulns = [] } = await get("https://api.osv.dev/v1/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package: { name, ecosystem } }),
    });
    for (const v of vulns) {
      if (seen.has(v.id) || known.has(v.id)) continue;
      // The same advisory under another database's identifier.
      if ((v.aliases ?? []).some((a) => known.has(a) || seen.has(a))) continue;
      seen.add(v.id);
      if (v.published.slice(0, 10) > READ_ON)
        fresh.push(
          `${v.published.slice(0, 10)} ${v.id} ${name}: ${v.summary ?? ""}`,
        );
    }
  }
  console.log(
    fresh.length
      ? `\nPublished since ${READ_ON} and not in the record:\n${fresh.sort().join("\n")}`
      : `\nNothing published since ${READ_ON} for the ${WATCHED.length} packages watched.`,
  );
}

if (wrong) {
  console.error(`\n${wrong} not as the record says. Read the advisory again.`);
  process.exit(1);
}
