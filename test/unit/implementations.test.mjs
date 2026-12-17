import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { plain } from "../../scripts/quote-text.mjs";
import {
  citedSources,
  deploymentOrganizations,
  publishProfile,
  validateProfiles,
} from "../../src/data/implementations/model.ts";
import { profiles } from "../../src/data/implementations/records.ts";
import { evidenceQualification } from "../../src/lib/implementations.ts";

const dpop = () => structuredClone(profiles.find((p) => p.slug === "dpop"));

test("the reviewed evidence has sources, scope, valid dates and event links", () => {
  assert.doesNotThrow(() => validateProfiles(profiles));
  const profile = dpop();
  profile.slug = "misspelled-flow";
  assert.throws(
    () =>
      validateProfiles(
        [profile],
        profiles.map((p) => p.slug),
      ),
    /no published flow/,
  );
  profile.slug = "dpop";
  profile.implementations[0].sources = [];
  assert.throws(() => validateProfiles([profile]), /claim needs a source/);
});

test("only accepted deployments count operators, regardless of observed support or project totals", () => {
  const profile = dpop();
  const operators = deploymentOrganizations(publishProfile(dpop()));
  assert.ok(operators >= 1);
  const report = structuredClone(profile.deployments[0]);
  report.id = "second-account";
  report.organization = ` ${report.organization.toUpperCase()} `;
  const pending = structuredClone(report);
  pending.id = "pending";
  pending.organization = "Another operator";
  pending.review.state = "pending";
  profile.deployments.push(report, pending);
  const observation = {
    id: "panel-support",
    kind: "observation",
    measure: "advertised-support",
    unit: "panel members",
    numerator: 7,
    denominator: 82,
    population: "A convenience panel",
    summary: "Advertised support only",
    limits: "Does not establish use",
    sources: structuredClone(report.sources),
    review: structuredClone(report.review),
  };
  profile.observations.push(observation, {
    ...observation,
    id: "project-count",
    measure: "reported-count",
    unit: "projects",
    numerator: 13000,
    denominator: undefined,
  });
  profile.events.push({
    id: "pending-event",
    kind: "evidence-added",
    date: profile.reviewedOn,
    summary: "Candidate evidence",
    evidenceIds: [report.id, pending.id],
  });
  validateProfiles([profile]);
  const published = publishProfile(profile);
  assert.equal(deploymentOrganizations(published), operators);
  assert.equal(published.observations[1].unit, "projects");
  assert.equal(published.observations[1].numerator, 13000);
  assert.ok(!published.deployments.some((p) => p.id === "pending"));
  assert.ok(!published.events.some((p) => p.id === "pending-event"));
  profile.deployments.push({ ...observation, id: "misclassified-observation" });
  assert.throws(() => validateProfiles([profile]), /not deployment evidence/);
});

test("release and report events need the right dated evidence", () => {
  const profile = dpop();
  const release = profile.events.find((e) => e.kind === "release");
  const date = release.date;
  release.date = "2024-01-01";
  assert.throws(
    () => validateProfiles([profile]),
    /matching dated implementation/,
  );
  release.date = date;
  release.kind = "report-published";
  assert.throws(() => validateProfiles([profile]), /matching dated deployment/);
  release.kind = "release";
  release.evidenceIds = [profile.deployments[0].id];
  assert.throws(
    () => validateProfiles([profile]),
    /matching dated implementation/,
  );
  release.evidenceIds = ["missing"];
  assert.throws(
    () => validateProfiles([profile]),
    /unknown evidence reference/,
  );
});

test("re-review preserves earlier evidence-added dates and rejects future events", () => {
  const profile = dpop();
  const original = profile.events.find((e) => e.kind === "evidence-added").date;
  const nextDay = (day) =>
    new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10);
  profile.reviewedOn = nextDay(profile.reviewedOn);
  profile.implementations[0].review.checkedOn = profile.reviewedOn;
  validateProfiles([profile]);
  assert.equal(
    publishProfile(profile).events.find((e) => e.kind === "evidence-added")
      .date,
    original,
  );
  profile.events[0].date = nextDay(profile.reviewedOn);
  assert.throws(
    () => validateProfiles([profile]),
    /event follows the profile review/,
  );
});

test("bad source addresses and inherited label names are rejected", () => {
  const badSource = dpop();
  badSource.implementations[0].sources[0].url = "https://";
  assert.throws(() => validateProfiles([badSource]), /public HTTPS source/);
  const badLabel = dpop();
  badLabel.deployments[0].attribution = "toString";
  assert.throws(
    () => validateProfiles([badLabel]),
    /attribute the deployment report/,
  );
  const badEvent = dpop();
  badEvent.events[0].kind = "constructor";
  assert.throws(() => validateProfiles([badEvent]), /name and date the event/);
});

test("compact qualifications retain early release wording and material limitations", () => {
  const entries = profiles.flatMap((profile) => [
    ...profile.implementations,
    ...profile.deployments,
  ]);
  const entry = (id) => entries.find((candidate) => candidate.id === id);
  assert.equal(evidenceQualification(entry("dpop-keycloak")), "");
  assert.equal(evidenceQualification(entry("mcp-keycloak")), "Experimental");
  assert.equal(
    evidenceQualification(entry("caep-google-workspace")),
    "Closed Beta",
  );
  assert.match(
    evidenceQualification(entry("gnap-rafiki")),
    /^Beta releases documented · Full RFC interoperability unverified/,
  );
  assert.match(
    evidenceQualification(entry("web-bot-auth-cloudflare")),
    /Rejects the format this guide illustrates/,
  );
  assert.equal(evidenceQualification(entry("a2a-eon")), "");
  assert.match(entry("a2a-eon").summary, /reported using A2A 0[.]3/);
  const invalid = dpop();
  invalid.implementations[0].qualification = " ";
  assert.throws(
    () => validateProfiles([invalid]),
    /qualification must not be empty/,
  );
});

test("an entry names parties its flow has, and a quote comes with its section", () => {
  const parties = { dpop: ["agent", "as", "api"] };
  assert.doesNotThrow(() => validateProfiles([dpop()], undefined, parties));
  const noParty = dpop();
  noParty.implementations[0].parties = [];
  assert.throws(() => validateProfiles([noParty]), /which parties/);
  const twice = dpop();
  twice.implementations[0].parties = ["as", "as"];
  assert.throws(() => validateProfiles([twice]), /which parties/);
  const stranger = dpop();
  stranger.implementations[0].parties = ["as", "mcp"];
  assert.throws(
    () => validateProfiles([stranger], undefined, parties),
    /dpop has no party mcp/,
  );
  const quoted = dpop();
  delete quoted.implementations[0].sources[0].section;
  quoted.implementations[0].sources[0].quote = "DPoP is supported.";
  assert.throws(() => validateProfiles([quoted]), /quote is a short passage/);
  quoted.implementations[0].sources[0].section = "DPoP";
  assert.doesNotThrow(() => validateProfiles([quoted]));
  quoted.implementations[0].sources[0].quote = "x".repeat(301);
  assert.throws(() => validateProfiles([quoted]), /quote is a short passage/);
});

const run = (script, ...args) =>
  spawnSync(process.execPath, [`scripts/${script}`, ...args], {
    cwd: new URL("../..", import.meta.url),
    encoding: "utf8",
  });

test("the coverage report names every flow and every party software can fill", () => {
  const report = run("implementation-coverage.mjs");
  assert.equal(report.status, 0, report.stderr);
  for (const profile of profiles) {
    assert.ok(report.stdout.includes(`\n${profile.slug}\n`), profile.slug);
    for (const entry of profile.implementations)
      assert.ok(report.stdout.includes(entry.id), entry.id);
  }
  assert.equal(run("implementation-coverage.mjs", "no-such-flow").status, 1);
  assert.match(
    run("implementation-coverage.mjs", "--products").stdout,
    /^Keycloak \(Keycloak\)\n(?: {4}\S.*\n){2,}/m,
  );
});

test("a worksheet is refused for a used id, an unknown party or a source with no quote", () => {
  const dir = mkdtempSync(join(tmpdir(), "worksheet-"));
  const file = join(dir, "dpop.json");
  const entry = dpop().implementations[0];
  const sheet = (change) => {
    const candidate = structuredClone(entry);
    candidate.id = "dpop-candidate";
    candidate.review.checkedOn = "2026-11-14";
    for (const source of candidate.sources) {
      source.section = "DPoP";
      source.quote = "DPoP is supported.";
    }
    change(candidate);
    writeFileSync(
      file,
      JSON.stringify({
        flow: "dpop",
        checkedOn: "2026-11-14",
        implementations: [candidate],
      }),
    );
    return run("implementation-check.mjs", "--emit", file);
  };
  try {
    const ok = sheet(() => {});
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /id: "dpop-candidate"/);
    const used = sheet((c) => {
      c.id = entry.id;
    });
    assert.equal(used.status, 1);
    assert.match(used.stderr, /already in the records/);
    const stranger = sheet((c) => {
      c.parties = ["mcp"];
    });
    assert.equal(stranger.status, 1);
    assert.match(stranger.stderr, /dpop has no party mcp/);
    const unquoted = sheet((c) => {
      delete c.sources[0].quote;
    });
    assert.equal(unquoted.status, 1);
    assert.match(unquoted.stderr, /needs a quote and its section/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("a quote copied from a page is found in the HTML or Markdown the server sends", () => {
  const quote = plain("The client uses the device code flow, by default.");
  for (const page of [
    "<p>The client uses the <a href='/x'>device code</a> flow, by default.</p>",
    "The client uses the [device code](https://example.com/x) flow, by default.",
    "<p>The client uses the <!--[--><code>device code</code><!--]--> flow, by default.</p>",
    "The client uses the `device code` flow , by default.",
  ])
    assert.ok(plain(page).includes(quote), page);
  assert.ok(
    plain("A value is 1 < 2 and the client uses it > once.").includes(
      plain("1 < 2 and the client uses it > once"),
    ),
    "a < in Markdown text is text, not a tag",
  );
  assert.ok(plain("It’s “quoted”").includes(plain(`It's "quoted"`)));
});

test("a party called generic is one the flow has, and the coverage report does not count it", () => {
  const parties = { dpop: ["agent", "as", "api"] };
  const profile = dpop();
  profile.genericParties = ["api"];
  assert.doesNotThrow(() => validateProfiles([profile], undefined, parties));
  profile.genericParties = ["third"];
  assert.throws(
    () => validateProfiles([profile], undefined, parties),
    /dpop: has no party third/,
  );
  const report = run("implementation-coverage.mjs", "url-elicitation").stdout;
  assert.match(report, /Third-party service \(third\) +generic/);
});

test("two worksheets applied to a flow on the same day share one evidence-added event", async () => {
  const dir = mkdtempSync(join(tmpdir(), "records-"));
  const data = new URL("../../src/data/implementations/", import.meta.url);
  for (const file of ["records.ts", "model.ts"])
    writeFileSync(join(dir, file), readFileSync(new URL(file, data)));
  const records = join(dir, "records.ts");
  const entry = dpop().implementations[0];
  const apply = (id) => {
    const candidate = structuredClone(entry);
    candidate.id = id;
    for (const source of candidate.sources) {
      source.section = "DPoP";
      source.quote = "DPoP is supported.";
    }
    const file = join(dir, `${id}.json`);
    writeFileSync(
      file,
      JSON.stringify({
        flow: "dpop",
        checkedOn: "2027-01-02",
        implementations: [candidate],
      }),
    );
    return spawnSync(
      process.execPath,
      ["scripts/implementation-check.mjs", "--apply", file],
      {
        cwd: new URL("../..", import.meta.url),
        encoding: "utf8",
        env: { ...process.env, IMPLEMENTATION_RECORDS: records },
      },
    );
  };
  try {
    for (const id of ["dpop-first-candidate", "dpop-second-candidate"]) {
      const result = apply(id);
      assert.equal(result.status, 0, result.stderr);
    }
    const { profiles: applied } = await import(pathToFileURL(records).href);
    assert.doesNotThrow(() => validateProfiles(applied));
    const events = applied
      .find((p) => p.slug === "dpop")
      .events.filter((e) => e.id === "dpop-added-2027-01-02");
    assert.equal(events.length, 1);
    assert.deepEqual(events[0].evidenceIds, [
      "dpop-first-candidate",
      "dpop-second-candidate",
    ]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("a worksheet that only names generic parties is applied without dating a review", async () => {
  const dir = mkdtempSync(join(tmpdir(), "records-"));
  const data = new URL("../../src/data/implementations/", import.meta.url);
  for (const file of ["records.ts", "model.ts"])
    writeFileSync(join(dir, file), readFileSync(new URL(file, data)));
  const records = join(dir, "records.ts");
  const file = join(dir, "dpop.json");
  writeFileSync(
    file,
    JSON.stringify({ flow: "dpop", checkedOn: "2027-01-03", generic: ["api"] }),
  );
  try {
    const result = spawnSync(
      process.execPath,
      ["scripts/implementation-check.mjs", "--apply", file],
      {
        cwd: new URL("../..", import.meta.url),
        encoding: "utf8",
        env: { ...process.env, IMPLEMENTATION_RECORDS: records },
      },
    );
    assert.equal(result.status, 0, result.stderr);
    const { profiles: applied } = await import(pathToFileURL(records).href);
    assert.doesNotThrow(() => validateProfiles(applied));
    const before = dpop();
    const after = applied.find((p) => p.slug === "dpop");
    assert.deepEqual(after.genericParties, ["api"]);
    assert.equal(after.reviewedOn, before.reviewedOn);
    assert.deepEqual(after.events, before.events);
    assert.deepEqual(after.implementations, before.implementations);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("a published flow with no record is given one by its first worksheet, and an unknown flow is refused", async () => {
  const dir = mkdtempSync(join(tmpdir(), "records-"));
  const data = new URL("../../src/data/implementations/", import.meta.url);
  writeFileSync(join(dir, "model.ts"), readFileSync(new URL("model.ts", data)));
  // The records as they are before a flow's first run: every flow is
  // published, and the last one has no profile.
  const last = profiles.at(-1);
  const text = readFileSync(new URL("records.ts", data), "utf8");
  const at = text.indexOf(`\n  {\n    slug: "${last.slug}",`);
  assert.ok(at > 0, "the last profile is where the file says it is");
  const records = join(dir, "records.ts");
  writeFileSync(records, `${text.slice(0, at)}\n];\n`);
  const entry = structuredClone(last.implementations[0]);
  for (const source of entry.sources) {
    source.section = "Overview";
    source.quote = "It is supported.";
  }
  const file = join(dir, "sheet.json");
  const sheet = (change, ...flags) => {
    const candidate = {
      flow: last.slug,
      checkedOn: "2027-01-04",
      scope: "What counts for this flow, and what does not.",
      searchNote: "What the first run read, and what it did not find.",
      implementations: [entry],
      generic: last.genericParties ?? [],
    };
    change(candidate);
    writeFileSync(file, JSON.stringify(candidate));
    return spawnSync(
      process.execPath,
      ["scripts/implementation-check.mjs", ...flags, file],
      {
        cwd: new URL("../..", import.meta.url),
        encoding: "utf8",
        env: { ...process.env, IMPLEMENTATION_RECORDS: records },
      },
    );
  };
  const slugs = async () =>
    (await import(`${pathToFileURL(records).href}?${Math.random()}`)).profiles;
  try {
    assert.match(
      spawnSync(
        process.execPath,
        ["scripts/implementation-coverage.mjs", last.slug],
        {
          cwd: new URL("../..", import.meta.url),
          encoding: "utf8",
          env: { ...process.env, IMPLEMENTATION_RECORDS: records },
        },
      ).stdout,
      new RegExp(
        `Not reviewed: no record yet[.]\\n[^]*\\(${entry.parties[0]}\\) +none`,
      ),
    );

    for (const flags of [["--emit"], ["--apply"]]) {
      const unknown = sheet(
        (c) => {
          c.flow = "no-such-flow";
        },
        ...flags,
      );
      assert.equal(unknown.status, 1);
      assert.match(unknown.stderr, /no published flow named no-such-flow/);
      for (const missing of ["scope", "searchNote"]) {
        const bare = sheet(
          (c) => {
            c[missing] = " ";
          },
          ...flags,
        );
        assert.equal(bare.status, 1);
        assert.match(bare.stderr, /has no record yet, so its first worksheet/);
      }
    }
    // What a worksheet holds is checked as it is for a flow with a record.
    const unquoted = sheet((c) => {
      c.implementations = [structuredClone(entry)];
      delete c.implementations[0].sources[0].quote;
    }, "--apply");
    assert.equal(unquoted.status, 1);
    assert.match(unquoted.stderr, /needs a quote and its section/);
    const stranger = sheet((c) => {
      c.implementations = [{ ...entry, parties: ["no-such-party"] }];
    }, "--apply");
    assert.equal(stranger.status, 1);
    assert.match(stranger.stderr, /has no party no-such-party/);
    // Nothing accepted: nothing to date a record by, so none is started.
    const nothing = sheet((c) => {
      c.implementations = [];
    }, "--apply");
    assert.equal(nothing.status, 0, nothing.stderr);
    assert.match(nothing.stdout, /Nothing written/);
    assert.ok(!(await slugs()).some((p) => p.slug === last.slug));

    const checked = sheet(() => {}, "--emit");
    assert.equal(checked.status, 0, checked.stderr);
    assert.match(checked.stdout, new RegExp(`id: "${entry.id}"`));
    const applied = sheet(() => {}, "--apply");
    assert.equal(applied.status, 0, applied.stderr);
    assert.match(applied.stdout, /record started; 1 entries written/);
    const now = await slugs();
    assert.doesNotThrow(() =>
      validateProfiles(
        now,
        profiles.map((p) => p.slug),
      ),
    );
    assert.equal(now.length, profiles.length);
    const made = now.find((p) => p.slug === last.slug);
    assert.equal(made.reviewedOn, "2027-01-04");
    assert.equal(made.scope, "What counts for this flow, and what does not.");
    assert.equal(
      made.searchNote,
      "What the first run read, and what it did not find.",
    );
    assert.deepEqual(made.genericParties, last.genericParties);
    assert.deepEqual(made.implementations, [entry]);
    assert.deepEqual(made.deployments, []);
    assert.deepEqual(made.observations, []);
    assert.deepEqual(made.events, [
      {
        id: `${last.slug}-added-2027-01-04`,
        kind: "evidence-added",
        date: "2027-01-04",
        summary: made.events[0].summary,
        evidenceIds: [entry.id],
      },
    ]);
    // The record is there now, so a second worksheet adds to it.
    const second = sheet((c) => {
      c.implementations = [{ ...entry, id: `${entry.id}-again` }];
    }, "--apply");
    assert.equal(second.status, 0, second.stderr);
    const both = (await slugs()).filter((p) => p.slug === last.slug);
    assert.equal(both.length, 1);
    assert.equal(both[0].implementations.length, 2);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("a page that carries several passages is cited once", () => {
  const npm = profiles
    .flatMap((profile) => profile.implementations)
    .find((entry) => entry.id === "wif-npm");
  assert.ok(npm.sources.length > new Set(npm.sources.map((s) => s.url)).size);
  assert.deepEqual(
    citedSources(npm.sources).map((source) => source.url),
    [
      "https://docs.npmjs.com/trusted-publishers",
      "https://github.blog/changelog/2025-07-31-npm-trusted-publishing-with-oidc-is-generally-available/",
    ],
  );
  for (const profile of profiles)
    for (const entry of [
      ...profile.implementations,
      ...profile.deployments,
      ...profile.observations,
    ]) {
      const urls = citedSources(entry.sources).map((source) => source.url);
      assert.equal(urls.length, new Set(urls).size, entry.id);
    }
});
