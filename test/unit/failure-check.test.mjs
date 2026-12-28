// scripts/failure-check.mjs, which asks OSV whether each advisory in the record
// of failures still says what the record quotes, and what is new. Nothing here
// reaches the network: each test hands the script the answers OSV might give,
// and holds it to the ways a run could say all is well and be wrong.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { run } from "../../scripts/failure-check.mjs";

const QUERY = "https://api.osv.dev/v1/query";
const osv = (id) => `https://api.osv.dev/v1/vulns/${id}`;

const written = {
  id: "GHSA-aaaa-aaaa-aaaa",
  cve: "CVE-2026-0001",
  publishedOn: "2026-12-01",
  url: "https://github.com/example/sdk/security/advisories/GHSA-aaaa-aaaa-aaaa",
  record: osv("GHSA-aaaa-aaaa-aaaa"),
  versions: "`sdk` 1.0.0 through 1.2.0, fixed in 1.3.0.",
  section: "Summary",
  quote: "The client sent the secret where the server pointed.",
};
const listed = {
  id: "GHSA-bbbb-bbbb-bbbb",
  publishedOn: "2026-12-02",
  title: "A listed advisory",
  url: "https://github.com/example/sdk/security/advisories/GHSA-bbbb-bbbb-bbbb",
  record: osv("GHSA-bbbb-bbbb-bbbb"),
};
const record = {
  failures: [{ advisories: [written] }],
  alsoOnRecord: [{ entries: [listed] }],
  readOn: "2026-12-27",
  watched: [
    ["sdk", "npm"],
    ["server", "npm"],
  ],
};

/** The two advisories as OSV serves them when nothing has changed. */
const asServed = () => ({
  [written.record]: {
    id: written.id,
    aliases: [written.cve],
    published: "2026-12-01T10:00:00Z",
    details: `### Summary\n${written.quote}`,
    references: [{ url: written.url }],
    affected: [
      {
        package: { name: "sdk" },
        ranges: [{ events: [{ introduced: "1.0.0" }, { fixed: "1.3.0" }] }],
      },
    ],
  },
  [listed.record]: {
    id: listed.id,
    summary: listed.title,
    published: "2026-12-02T10:00:00Z",
    references: [{ url: listed.url }],
  },
});

/**
 * A stand-in for OSV. `pages` answers a package search: it is given the
 * package's name and the page token sent, and returns that page.
 */
function osvWith({ advisories = asServed(), pages = () => ({}) } = {}) {
  const asked = { advisories: [], searches: [] };
  const get = async (url, init) => {
    if (url === QUERY) {
      const body = JSON.parse(init.body);
      asked.searches.push(body);
      return pages(body.package.name, body.page_token);
    }
    asked.advisories.push(url);
    return advisories[url];
  };
  return { asked, get };
}

async function check(args, osvAnswers) {
  const lines = [];
  const code = await run(args, {
    record,
    get: osvAnswers.get,
    log: (line) => lines.push(line),
    error: (line) => lines.push(line),
  });
  return { code, said: lines.join("\n") };
}

test("a run asks every advisory in the record and passes when each is as recorded", async () => {
  const there = osvWith();
  const { code, said } = await check([], there);
  assert.equal(code, 0, said);
  assert.deepEqual(there.asked.advisories, [written.record, listed.record]);
  assert.equal(there.asked.searches.length, 0, "no search without --new");
});

test("--new asks every advisory as well, and fails on a passage that has changed", async () => {
  for (const args of [[], ["--new"]]) {
    const advisories = asServed();
    advisories[written.record].details = "### Summary\nReworded since.";
    const there = osvWith({ advisories });
    const { code, said } = await check(args, there);
    assert.equal(code, 1, `${args}: ${said}`);
    assert.match(said, /MISSING GHSA-aaaa-aaaa-aaaa quote/);
    assert.deepEqual(there.asked.advisories, [written.record, listed.record]);
  }
});

test("--new searches each watched package", async () => {
  const there = osvWith();
  const { code, said } = await check(["--new"], there);
  assert.equal(code, 0, said);
  assert.deepEqual(
    there.asked.searches.map((s) => s.package.name),
    ["sdk", "server"],
  );
  assert.match(said, /Nothing published on or after 2026-12-27/);
});

test("an advisory published later on the day the record was read is listed", async () => {
  const there = osvWith({
    pages: (name) =>
      name === "sdk"
        ? {
            vulns: [
              { id: "GHSA-cccc-cccc-cccc", published: "2026-12-27T23:59:59Z" },
              { id: "GHSA-dddd-dddd-dddd", published: "2026-12-26T23:59:59Z" },
            ],
          }
        : {},
  });
  const { said } = await check(["--new"], there);
  assert.match(said, /2026-12-27 GHSA-cccc-cccc-cccc sdk/);
  assert.doesNotMatch(said, /GHSA-dddd-dddd-dddd/, "the day before is old");
});

test("what the record has is not listed as new, under any of its identifiers", async () => {
  const there = osvWith({
    pages: () => ({
      vulns: [
        { id: written.id, published: "2026-12-27T08:00:00Z" },
        { id: listed.id, published: "2026-12-28T08:00:00Z" },
        {
          id: "PYSEC-2026-1",
          aliases: [written.id],
          published: "2026-12-28T08:00:00Z",
        },
      ],
    }),
  });
  const { said } = await check(["--new"], there);
  assert.match(said, /Nothing published on or after/);
});

test("a search follows every page OSV names, an empty first page included", async () => {
  const there = osvWith({
    pages: (name, token) => {
      if (name !== "sdk") return {};
      if (!token) return { next_page_token: "two" };
      if (token === "two")
        return {
          vulns: [
            { id: "GHSA-eeee-eeee-eeee", published: "2026-12-29T00:00:00Z" },
          ],
          next_page_token: "three",
        };
      // The same advisory again on a later page is one advisory.
      return {
        vulns: [
          { id: "GHSA-eeee-eeee-eeee", published: "2026-12-29T00:00:00Z" },
        ],
      };
    },
  });
  const { said } = await check(["--new"], there);
  assert.deepEqual(
    there.asked.searches
      .filter((s) => s.package.name === "sdk")
      .map((s) => s.page_token),
    [undefined, "two", "three"],
  );
  assert.equal(said.match(/GHSA-eeee-eeee-eeee/g).length, 1, said);
});

test("a search that is never told the last page stops and says so", async () => {
  const there = osvWith({ pages: () => ({ next_page_token: "again" }) });
  await assert.rejects(check(["--new"], there), /another page for sdk/);
});

test("a package or a fixed version the advisory lists and the record does not name fails", async () => {
  const advisories = asServed();
  advisories[written.record].affected.push({
    package: { name: "sdk-express" },
    ranges: [{ events: [{ introduced: "2.0.0" }, { fixed: "2.0.2" }] }],
  });
  const { code, said } = await check([], osvWith({ advisories }));
  assert.equal(code, 1);
  assert.match(said, /MISSING GHSA-aaaa-aaaa-aaaa versions name sdk-express/);
  assert.match(
    said,
    /MISSING GHSA-aaaa-aaaa-aaaa versions name the fix 2\.0\.2/,
  );
});

test("an option the script does not have is refused, and nothing is asked", async () => {
  const there = osvWith();
  const { code, said } = await check(["--quotes"], there);
  assert.equal(code, 2);
  assert.match(said, /Not an option: --quotes/);
  assert.equal(there.asked.advisories.length, 0);
});
