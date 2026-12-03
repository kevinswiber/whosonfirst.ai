// The site's data as JSON, at /data/<name>.json (src/pages/data/). Each file
// says when it was checked and under what license, says only what the pages
// say, and every reference in it, to another record or to a page, resolves.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { CONTENT_LICENSE, REVIEWED_ISO, SOURCE } from "../../src/data/site.ts";
import { exists, FLOWS, file, ORIGIN, pageAt, some } from "../support/site.mjs";

const NAMES = ["flows", "standards", "history", "implementations"];
const data = Object.fromEntries(
  NAMES.map((name) => {
    const text = file(`data/${name}.json`);
    return [name, text ? JSON.parse(text) : undefined];
  }),
);
const { flows, standards, history, implementations } = data;

test("each file is built, and opens with what it is, when it was checked, its license and its source", () => {
  for (const name of NAMES) {
    const d = data[name];
    assert.ok(d, `/data/${name}.json was not built`);
    assert.ok(d.description?.length > 20, `${name}: says what it holds`);
    assert.equal(d.reviewed, REVIEWED_ISO, name);
    assert.equal(d.license, CONTENT_LICENSE, name);
    assert.equal(d.source, SOURCE, name);
  }
});

test("/llms.txt and the About page list every file", () => {
  const llms = file("llms.txt");
  const about = pageAt("/about/").html;
  for (const name of NAMES) {
    assert.ok(
      llms.includes(`${ORIGIN}/data/${name}.json`),
      `llms.txt: ${name}`,
    );
    assert.ok(about.includes(`href="/data/${name}.json"`), `about: ${name}`);
  }
  assert.ok(
    llms.indexOf("## Data") < llms.indexOf("## Optional"),
    "the data comes before the section a reader may skip",
  );
});

test("there is a record for every flow page, and each flow's references resolve", () => {
  const slugs = new Set(flows.flows.map((f) => f.slug));
  assert.deepEqual(
    [...slugs].sort(),
    FLOWS.map((path) => path.split("/")[2]).sort(),
  );
  const ids = new Set(standards.standards.map((s) => s.id));
  const wrong = [];
  for (const f of flows.flows) {
    for (const s of f.standards)
      if (!ids.has(s.id)) wrong.push(`${f.slug}: standard ${s.id}`);
    for (const b of f.basis)
      if (!f.standards.some((s) => s.id === b))
        wrong.push(`${f.slug}: basis ${b} is not among its standards`);
    for (const r of f.related)
      if (!slugs.has(r)) wrong.push(`${f.slug}: related ${r}`);
  }
  for (const s of standards.standards)
    for (const r of s.related ?? [])
      if (r.entry && !ids.has(r.entry))
        wrong.push(`${s.id}: related ${r.entry}`);
  for (const e of history.events)
    if (e.entry && !ids.has(e.entry)) wrong.push(`${e.id}: entry ${e.entry}`);
  assert.deepEqual(some(wrong), []);
});

test("every implementation record names a flow, and parties that flow's diagram has", () => {
  const participants = new Map(
    flows.flows.map((f) => [f.slug, new Set(f.participants.map((p) => p.id))]),
  );
  const wrong = [];
  for (const p of implementations.flows) {
    const has = participants.get(p.flow);
    if (!has) {
      wrong.push(`${p.flow}: no such flow`);
      continue;
    }
    for (const e of p.implementations)
      for (const party of e.parties)
        if (!has.has(party)) wrong.push(`${e.id}: party ${party}`);
  }
  assert.deepEqual(some(wrong), []);
});

test("nothing kept for a record's reviewers is published", () => {
  const text = file("data/implementations.json");
  for (const key of ["quote", "rationale", "section", "state"])
    assert.ok(
      !text.includes(`"${key}":`),
      `"${key}" is in implementations.json`,
    );
});

test("every address on this site that a file gives is a page, and every fragment is on it", () => {
  const missing = [];
  const look = (value, where) => {
    if (typeof value === "string") {
      if (!value.startsWith(`${ORIGIN}/`)) return;
      const url = new URL(value);
      const page = pageAt(url.pathname);
      if (!page && !exists(url.pathname)) missing.push(`${where}: ${value}`);
      else if (url.hash && !page?.html.includes(`id="${url.hash.slice(1)}"`))
        missing.push(`${where}: ${value} (no such section)`);
    } else if (value && typeof value === "object")
      for (const v of Object.values(value)) look(v, where);
  };
  for (const name of NAMES) look(data[name], name);
  assert.deepEqual(some(missing), []);
});
