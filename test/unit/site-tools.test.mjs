// The tools a page offers an agent through WebMCP: how an address is read,
// how /llms.txt is listed, and how the tools are registered and withdrawn.
// test/browser/site-tools.test.mjs runs them against the built site.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  listedPages,
  pageAddress,
  registerSiteTools,
  siteOriginOf,
  siteTools,
} from "../../src/lib/site-tools.ts";

const origin = "https://preview.example";
const site = "https://whosonfirst.ai";

test("an address names a page by its path, at the origin the page came from", () => {
  for (const address of [
    "/flows/dpop/",
    "/flows/dpop",
    "flows/dpop",
    " /flows/dpop/index.md ",
    "/flows/dpop/index.html",
    `${origin}/flows/dpop/`,
    `${site}/flows/dpop/index.md`,
  ])
    assert.equal(
      pageAddress(address, origin, site).href,
      `${origin}/flows/dpop/`,
      address,
    );
  assert.equal(pageAddress("/", origin, site).href, `${origin}/`);
  assert.equal(
    pageAddress("/flows/dpop/#step-3", origin, site).href,
    `${origin}/flows/dpop/#step-3`,
  );
});

test("an address elsewhere, or of a file, is refused", () => {
  for (const address of [
    "https://example.com/flows/dpop/",
    "/data/flows.json",
    "/llms.txt",
    "whosonfirst.ai/flows/dpop/",
    "//example.com/x/",
  ])
    assert.throws(() => pageAddress(address, origin, site), Error, address);
});

test("the site's own origin is read from the canonical link, or else from og:url", () => {
  const doc = (found) => ({
    querySelector: (selector) => found[selector] ?? null,
  });
  const canonical = 'link[rel="canonical"]';
  const ogUrl = 'meta[property="og:url"]';
  assert.equal(
    siteOriginOf(
      doc({
        [canonical]: { href: `${site}/flows/` },
        [ogUrl]: { content: "https://other.example/" },
      }),
    ),
    site,
  );
  assert.equal(
    siteOriginOf(doc({ [ogUrl]: { content: `${site}/search/` } })),
    site,
  );
  assert.equal(siteOriginOf(doc({})), undefined);
  assert.equal(
    siteOriginOf(doc({ [ogUrl]: { content: "not an address" } })),
    undefined,
  );
});

test("list_pages gives each link of /llms.txt under its heading", () => {
  const index = [
    "# Who’s on First",
    "",
    "> A field guide.",
    "",
    "Each link below is the Markdown form of a page. All of the pages in one file: https://whosonfirst.ai/llms-full.txt",
    "",
    "## Flows",
    "",
    "- [DPoP](https://whosonfirst.ai/flows/dpop/index.md): Proof bound to a key.",
    "- [Untitled](https://whosonfirst.ai/x/index.md)",
    "",
    "## Data",
    "",
    "- [flows.json](https://whosonfirst.ai/data/flows.json): Each flow.",
  ].join("\n");
  assert.deepEqual(listedPages(index), [
    {
      section: "Flows",
      title: "DPoP",
      url: "https://whosonfirst.ai/flows/dpop/",
      markdown: "https://whosonfirst.ai/flows/dpop/index.md",
      summary: "Proof bound to a key.",
    },
    {
      section: "Flows",
      title: "Untitled",
      url: "https://whosonfirst.ai/x/",
      markdown: "https://whosonfirst.ai/x/index.md",
      summary: "",
    },
  ]);
});

test("each tool has a name WebMCP accepts, a description and both schemas", () => {
  const tools = siteTools({ origin });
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
  );
  for (const tool of tools) {
    assert.match(tool.name, /^[A-Za-z0-9_.-]{1,128}$/);
    assert.ok(tool.title && tool.description, tool.name);
    assert.equal(tool.inputSchema.type, "object", tool.name);
    assert.equal(tool.outputSchema.type, "object", tool.name);
    assert.equal(typeof tool.execute, "function", tool.name);
  }
  assert.deepEqual(
    tools.filter((t) => !t.annotations.readOnlyHint).map((t) => t.name),
    ["open_page"],
  );
});

const fakeWindow = (places = {}) => ({
  location: { origin },
  navigator: { ...(places.navigator && { modelContext: places.navigator }) },
  document: {
    querySelector: () => ({ href: `${site}/` }),
    ...(places.document && { modelContext: places.document }),
  },
  ...(places.window && { toolManager: places.window }),
});

const registry = () => {
  const calls = [];
  return {
    calls,
    registerTool: (tool, options) => calls.push({ tool, options }),
  };
};

test("the tools are registered with document.modelContext first, in both shapes", () => {
  const document = registry();
  const toolManager = registry();
  const navigator = registry();
  const controller = new AbortController();
  const names = registerSiteTools(
    controller.signal,
    fakeWindow({ document, window: toolManager, navigator }),
  );
  assert.equal(names.length, 6);
  assert.equal(toolManager.calls.length, 0, "registered once, not twice");
  assert.equal(navigator.calls.length, 0, "registered once, not twice");
  const { tool, options } = document.calls[0];
  assert.equal(options.signal, controller.signal);
  assert.equal(tool.name, "search_guide");
  assert.equal(typeof tool.execute, "function");
  assert.ok(tool.description && tool.inputSchema && tool.outputSchema);
  const { naturalLanguageProperties: nl } = tool;
  assert.equal(nl.description, tool.description);
  assert.equal(nl.inputSchema, tool.inputSchema);
  assert.equal(nl.outputSchema, tool.outputSchema);
  assert.equal(nl.title, tool.title);
  assert.equal(nl.name, undefined);
});

test("window.toolManager comes next, and navigator.modelContext last", () => {
  const toolManager = registry();
  const navigator = registry();
  registerSiteTools(
    new AbortController().signal,
    fakeWindow({ window: toolManager, navigator }),
  );
  assert.equal(toolManager.calls.length, 6);
  assert.equal(navigator.calls.length, 0);
  const alone = registry();
  registerSiteTools(
    new AbortController().signal,
    fakeWindow({ navigator: alone }),
  );
  assert.equal(alone.calls.length, 6);
});

test("a document.modelContext with no registerTool is passed over", () => {
  const toolManager = registry();
  registerSiteTools(
    new AbortController().signal,
    fakeWindow({ window: toolManager, document: { getTools() {} } }),
  );
  assert.equal(
    toolManager.calls.length,
    6,
    "as in the draft, where it is where an agent finds tools",
  );
});

test("nothing is registered without WebMCP, or once the signal is aborted", () => {
  assert.deepEqual(
    registerSiteTools(new AbortController().signal, fakeWindow()),
    [],
  );
  const navigator = registry();
  registerSiteTools(AbortSignal.abort(), fakeWindow({ navigator }));
  assert.equal(navigator.calls.length, 0);
});

test("a refused registration does not stop the others", async () => {
  const warned = [];
  const warn = console.warn;
  console.warn = (message) => warned.push(message);
  try {
    let n = 0;
    const navigator = {
      registerTool() {
        n += 1;
        if (n === 1) throw new TypeError("refused");
        if (n === 2) return Promise.reject(new TypeError("refused later"));
      },
    };
    const names = registerSiteTools(
      new AbortController().signal,
      fakeWindow({ navigator }),
    );
    await new Promise((r) => setTimeout(r));
    assert.equal(n, 6);
    assert.equal(names.length, 5);
    assert.equal(warned.length, 2);
  } finally {
    console.warn = warn;
  }
});

const answer = (body, status = 200) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
  });

test("search_guide asks the full search, and falls back to the names of pages", async () => {
  const asked = [];
  const quick = [
    {
      title: "DPoP",
      href: "/standards/rfc9449/",
      type: "Standard",
      summary: "Proof bound to a key.",
      aliases: ["RFC 9449"],
    },
  ];
  let full = answer({
    results: [
      {
        href: "/flows/dpop/",
        title: "DPoP",
        section: "Step 1",
        type: "Flow",
        excerpt: "The client signs.",
      },
    ],
  });
  const fetch = async (url) => {
    asked.push(String(url));
    return String(url).endsWith("quick-matches.json") ? answer(quick) : full;
  };
  const [search] = siteTools({ origin, siteOrigin: site, fetch });
  assert.deepEqual(await search.execute({ query: "  RFC　 9449 " }), {
    searched: "full",
    results: [
      {
        title: "DPoP",
        section: "Step 1",
        type: "Flow",
        url: `${site}/flows/dpop/`,
        excerpt: "The client signs.",
      },
    ],
  });
  assert.equal(asked[0], `${origin}/search?q=RFC+9449&format=json`);

  full = answer({ error: "Too many searches. Try again in a minute." }, 429);
  const fallback = await search.execute({ query: "rfc 9449" });
  assert.equal(fallback.searched, "names");
  assert.match(fallback.note, /^Too many searches/);
  assert.deepEqual(fallback.results, [
    {
      title: "DPoP",
      type: "Standard",
      url: `${site}/standards/rfc9449/`,
      excerpt: "Proof bound to a key.",
    },
  ]);
  await assert.rejects(search.execute({ query: "" }), /query is required/);
  await assert.rejects(
    search.execute({ query: "x".repeat(501) }),
    /at most 500/,
  );
});

test("list_standards narrows by status, topic and name", async () => {
  const standards = [
    {
      id: "rfc9449",
      name: "DPoP",
      ref: "RFC 9449",
      status: "rfc",
      topics: ["proof-of-possession"],
      url: "u1",
    },
    {
      id: "oauth-2-1",
      name: "OAuth 2.1",
      ref: "draft-ietf-oauth-v2-1",
      status: "wg-draft",
      topics: ["core"],
      url: "u2",
    },
  ];
  const fetch = async () => answer({ reviewed: "2026-12", standards });
  const tool = siteTools({ origin, fetch }).find(
    (t) => t.name === "list_standards",
  );
  const ids = async (input) =>
    (await tool.execute(input)).standards.map((s) => s.id);
  assert.deepEqual(await ids({}), ["rfc9449", "oauth-2-1"]);
  assert.deepEqual(await ids({ status: "rfc" }), ["rfc9449"]);
  assert.deepEqual(await ids({ topic: "core" }), ["oauth-2-1"]);
  assert.deepEqual(await ids({ name: "rfc9449" }), ["rfc9449"]);
  assert.deepEqual(await ids({ name: "OAuth 2.1" }), ["oauth-2-1"]);
  await assert.rejects(
    tool.execute({ status: "published" }),
    /status is one of/,
  );
});

test("read_page reads the Markdown copy, and open_page opens a page that exists", async () => {
  const asked = [];
  const fetch = async (url, init) => {
    asked.push(`${init?.method ?? "GET"} ${url}`);
    return new URL(url).pathname.startsWith("/missing/")
      ? answer("", 404)
      : answer("# DPoP");
  };
  const opened = [];
  const tools = siteTools({
    origin,
    siteOrigin: site,
    fetch,
    go: (href) => opened.push(href),
  });
  const read = tools.find((t) => t.name === "read_page");
  const open = tools.find((t) => t.name === "open_page");
  assert.deepEqual(await read.execute({ path: `${site}/flows/dpop/#step-2` }), {
    url: `${site}/flows/dpop/`,
    markdown: "# DPoP",
  });
  assert.equal(asked.at(-1), `GET ${origin}/flows/dpop/index.md`);
  await assert.rejects(
    read.execute({ path: "/missing/" }),
    /no page at \/missing\//,
  );
  assert.deepEqual(await open.execute({ path: "/flows/dpop/#step-2" }), {
    url: `${origin}/flows/dpop/#step-2`,
  });
  assert.equal(asked.at(-1), `HEAD ${origin}/flows/dpop/`);
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(opened, [`${origin}/flows/dpop/#step-2`]);
  await assert.rejects(open.execute({ path: "/missing/" }));
  await new Promise((r) => setTimeout(r));
  assert.equal(opened.length, 1);
});
