// The tools a page offers an agent through WebMCP, on the built site. Chromium
// here runs without WebMCP, so each test gives the page a registry of its own
// before its scripts run, as document.modelContext or as window.toolManager,
// and calls the tools the page registered with it. webmcp.test.mjs runs them
// through Chromium's own WebMCP.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { open, useBrowser } from "../support/browser.mjs";

const site = useBrowser();

// Runs in the page before its own scripts. Keeps each registration, and
// whether its signal has been aborted.
function giveRegistry(where) {
  const registered = [];
  const registry = {
    registerTool(tool, options) {
      registered.push({ tool, signal: options?.signal });
    },
  };
  if (where === "document")
    Object.defineProperty(Document.prototype, "modelContext", {
      value: registry,
      configurable: true,
    });
  else window.toolManager = registry;
  window.__registered = registered;
  window.__call = (name, input) => {
    const entry = registered.find(
      ({ tool, signal }) => tool.name === name && !signal?.aborted,
    );
    if (!entry) throw new Error(`no tool named ${name}`);
    return entry.tool.execute(input, { signal: new AbortController().signal });
  };
}

async function pageWithRegistry(where = "document") {
  const ctx = await site.context();
  await ctx.addInitScript(giveRegistry, where);
  return ctx.newPage();
}

const call = (page, name, input = {}) =>
  page.evaluate(([n, i]) => window.__call(n, i), [name, input]);

test("every page registers its tools with document.modelContext on load", async () => {
  const page = await pageWithRegistry();
  for (const path of ["/", "/flows/dpop/", "/standards/", "/search/"]) {
    await open(page, site.url(path));
    const tools = await page.evaluate(() =>
      window.__registered.map(({ tool, signal }) => ({
        name: tool.name,
        description: tool.description,
        nested: tool.naturalLanguageProperties?.description,
        input: tool.inputSchema?.type,
        output: tool.naturalLanguageProperties?.outputSchema?.type,
        execute: typeof tool.execute,
        signal: signal instanceof AbortSignal && !signal.aborted,
      })),
    );
    assert.deepEqual(
      tools.map((t) => t.name),
      [
        "search_guide",
        "list_pages",
        "read_page",
        "list_flows",
        "list_standards",
        "open_page",
      ],
      path,
    );
    for (const t of tools) {
      assert.ok(
        t.description && t.nested === t.description,
        `${path} ${t.name}`,
      );
      assert.equal(t.input, "object");
      assert.equal(t.output, "object");
      assert.equal(t.execute, "function");
      assert.equal(t.signal, true, `${path} ${t.name} has a live signal`);
    }
  }
  await page.context().close();
});

test("window.toolManager is used where the browser has only it", async () => {
  const page = await pageWithRegistry("toolManager");
  await open(page, site.url("/"));
  assert.equal(await page.evaluate(() => window.__registered.length), 6);
  await page.context().close();
});

test("leaving the page withdraws its tools, and coming back offers them again", async () => {
  const page = await pageWithRegistry();
  await open(page, site.url("/flows/"));
  const aborted = () =>
    page.evaluate(() =>
      window.__registered.map(({ signal }) => signal.aborted),
    );
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: true }),
    ),
  );
  assert.deepEqual(await aborted(), Array(6).fill(true));
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    ),
  );
  assert.deepEqual(await aborted(), [
    ...Array(6).fill(true),
    ...Array(6).fill(false),
  ]);
  await page.context().close();
});

test("list_pages and read_page give the guide's own Markdown", async () => {
  const page = await pageWithRegistry();
  await open(page, site.url("/"));
  const { pages } = await call(page, "list_pages");
  const dpop = pages.find((p) => new URL(p.url).pathname === "/flows/dpop/");
  assert.ok(dpop, "DPoP is listed");
  assert.equal(dpop.section, "Flows");
  assert.ok(dpop.summary);
  const read = await call(page, "read_page", { path: dpop.url });
  assert.equal(new URL(read.url).pathname, "/flows/dpop/");
  assert.match(read.markdown, /^# /);
  assert.match(read.markdown, /DPoP/);
  await assert.rejects(
    call(page, "read_page", { path: "/no-such-page/" }),
    /no page at \/no-such-page\//,
  );
  await assert.rejects(
    call(page, "read_page", { path: "https://example.com/" }),
    /Only pages of this site/,
  );
  await page.context().close();
});

test("on a page with no canonical link, the site's own addresses are still read", async () => {
  // /search/ is not indexed, so it names its address only in og:url. The
  // addresses list_pages gives are the site's own, not this server's.
  const page = await pageWithRegistry();
  await open(page, site.url("/search/"));
  const { pages } = await call(page, "list_pages");
  const dpop = pages.find((p) => new URL(p.url).pathname === "/flows/dpop/");
  assert.notEqual(new URL(dpop.url).origin, site.origin);
  const read = await call(page, "read_page", { path: dpop.url });
  assert.equal(read.url, dpop.url);
  await page.context().close();
});

test("list_flows and list_standards read the published records", async () => {
  const page = await pageWithRegistry();
  await open(page, site.url("/"));
  const flows = await call(page, "list_flows");
  assert.match(flows.reviewed, /^\d{4}-\d{2}$/);
  assert.ok(
    flows.flows.some((f) => f.slug === "dpop" && f.rating && f.basis.length),
  );
  const all = await call(page, "list_standards");
  const rfcs = await call(page, "list_standards", { status: "rfc" });
  assert.ok(
    rfcs.standards.length > 0 && rfcs.standards.length < all.standards.length,
  );
  assert.ok(rfcs.standards.every((s) => s.status === "rfc"));
  const named = await call(page, "list_standards", { name: "9449" });
  assert.deepEqual(
    named.standards.map((s) => s.ref),
    ["RFC 9449"],
  );
  await page.context().close();
});

test("search_guide asks the full search, and without it matches the names of pages", async () => {
  const page = await pageWithRegistry();
  const asked = [];
  let full = (route) =>
    route.fulfill({
      json: {
        results: [
          {
            href: "/flows/dpop/",
            title: "DPoP",
            section: "",
            type: "Flow",
            excerpt: "Signed proof.",
          },
        ],
      },
    });
  await page.route(
    (url) => url.pathname === "/search",
    (route) => {
      asked.push(new URL(route.request().url()).search);
      return full(route);
    },
  );
  await open(page, site.url("/"));
  const found = await call(page, "search_guide", {
    query: "sender  constrained",
  });
  assert.deepEqual(asked, ["?q=sender+constrained&format=json"]);
  assert.equal(found.searched, "full");
  assert.equal(new URL(found.results[0].url).pathname, "/flows/dpop/");

  full = (route) =>
    route.fulfill({
      status: 503,
      json: {
        error:
          "Search is temporarily unavailable. Try again or browse the guide.",
      },
    });
  const names = await call(page, "search_guide", { query: "RFC 9449" });
  assert.equal(names.searched, "names");
  assert.match(names.note, /temporarily unavailable/);
  assert.ok(
    names.results.some(
      (r) => new URL(r.url).pathname === "/standards/rfc9449/",
    ),
  );
  await page.context().close();
});

test("open_page opens a page of the guide in the tab", async () => {
  const page = await pageWithRegistry();
  await open(page, site.url("/"));
  const opened = page.waitForURL(site.url("/flows/dpop/#overview"));
  const answer = await call(page, "open_page", {
    path: "/flows/dpop/#overview",
  });
  assert.equal(answer.url, site.url("/flows/dpop/#overview"));
  await opened;
  await assert.rejects(
    call(page, "open_page", { path: "/no-such-page/" }),
    /no page at/,
  );
  assert.equal(page.url(), site.url("/flows/dpop/#overview"));
  await page.context().close();
});
