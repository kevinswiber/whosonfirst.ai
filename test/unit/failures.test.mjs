// The record of failures under /failures/, in src/data/failures/: checks that
// published code skipped, each with the advisories that say so. What an entry
// says is checked against its advisory by `npm run failures:check`, which asks
// each one over the network. What can be checked by rule, with nothing fetched,
// is checked here: the shape the page draws, and that no advisory is told twice.
//
// Node strips the types from the files as it loads them; they import types only.
import { strict as assert } from "node:assert";
import { test } from "node:test";

const dir = new URL("../../src/data/failures/", import.meta.url);
const { failures } = await import(new URL("records.ts", dir));
const { alsoOnRecord, READ_ON, refusals } = await import(
  new URL("listed.ts", dir)
);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const GHSA = /^GHSA(-[23456789cfghjmpqrvwx]{4}){3}$/;
const CVE = /^CVE-\d{4}-\d{4,}$/;
// The longest passage the record copies from an advisory, as the implementation
// records allow of a source.
const QUOTE_LIMIT = 300;

const written = failures.flatMap((f) =>
  f.advisories.map((a) => ({ ...a, where: f.slug })),
);
const listed = alsoOnRecord.flatMap((g) =>
  g.entries.map((a) => ({ ...a, where: g.check })),
);

function advisory(a) {
  const at = `${a.where}: ${a.id}`;
  assert.match(a.id, GHSA, at);
  if (a.cve) assert.match(a.cve, CVE, at);
  assert.match(a.publishedOn, DAY, at);
  assert.ok(a.publishedOn <= READ_ON, `${at} was published after it was read`);
  assert.ok(a.project.trim(), at);
  assert.ok(
    a.url.startsWith("https://github.com/") && a.url.endsWith(`/${a.id}`),
    `${at}: the address is not the advisory’s own page`,
  );
  assert.equal(a.record, `https://api.osv.dev/v1/vulns/${a.id}`, at);
}

test("there is a record to check, and the day it was read is a date", () => {
  assert.ok(failures.length > 0);
  assert.match(READ_ON, DAY);
});

test("each failure has an address of its own, with no dot in it", () => {
  const slugs = failures.map((f) => f.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("each failure opens with evidence and one question that has one right answer", () => {
  for (const f of failures) {
    assert.ok(f.evidence.exhibits.length > 0, `${f.slug}: nothing to look at`);
    const right = f.question.options.filter((o) => o.correct);
    assert.equal(right.length, 1, `${f.slug}: one answer is right`);
    assert.ok(f.question.options.length >= 2, f.slug);
    assert.ok(f.question.options.length <= 3, f.slug);
    for (const o of f.question.options)
      assert.ok(o.why.trim(), `${f.slug}: an answer does not say why`);
  }
});

test("each failure is shown beside the working version, with its rule and an advisory", () => {
  for (const f of failures) {
    assert.ok(f.withCheck.exhibits.length > 0, `${f.slug}: no working version`);
    assert.ok(f.rules.length > 0, `${f.slug}: no rule`);
    assert.ok(f.advisories.length > 0, `${f.slug}: no advisory`);
    assert.ok(f.happened.length > 1, f.slug);
    assert.ok(f.todo.length > 0, f.slug);
    for (const rule of f.rules) {
      assert.ok(rule.quote.trim() && rule.source.trim(), f.slug);
      assert.ok(rule.url.startsWith("https://"), f.slug);
      assert.match(rule.since, /\d{4}/, `${f.slug}: a rule has no date`);
    }
  }
});

test("the steps a failure names are steps of its flow", async () => {
  for (const f of failures) {
    const module = await import(new URL(`../flows/${f.at.flow}.ts`, dir));
    const flow = Object.values(module)[0];
    assert.ok(f.at.steps.length > 0, f.slug);
    for (const step of f.at.steps)
      assert.ok(
        Number.isInteger(step) && step >= 1 && step <= flow.steps.length,
        `${f.slug}: ${f.at.flow} has no step ${step}`,
      );
  }
});

test("an advisory that is written up is told in its own words", () => {
  for (const a of written) {
    advisory(a);
    const at = `${a.where}: ${a.id}`;
    assert.ok(a.quote.trim() && a.section.trim() && a.versions.trim(), at);
    assert.ok(a.quote.length <= QUOTE_LIMIT, `${at}: the passage is too long`);
    if (a.afterUpgrade !== undefined) {
      const { lead, steps } = a.afterUpgrade;
      assert.ok(Array.isArray(steps) && steps.length > 0, `${at}: no step`);
      for (const step of steps) assert.ok(step.trim(), at);
      if (lead !== undefined) assert.ok(lead.trim(), at);
    }
  }
});

test("an advisory that is only listed carries its own title", () => {
  assert.ok(listed.length > 0);
  for (const a of listed) {
    advisory(a);
    assert.ok(a.title.trim(), `${a.where}: ${a.id}`);
  }
});

test("no advisory is on the record twice", () => {
  const ids = [...written, ...listed].map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("a check that refused the reader rests on a quoted source", () => {
  for (const r of refusals) {
    assert.ok(r.see.trim() && r.check.trim() && r.means.trim());
    assert.ok(r.source.url.startsWith("https://"), r.see);
    assert.ok(r.source.quote.trim() && r.source.label.trim(), r.see);
  }
});
