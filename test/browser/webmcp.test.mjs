// The tools as an agent in Chromium finds them, through the browser's own
// WebMCP, which this file turns on. site-tools.test.mjs runs each tool
// against a registry the test gives the page; this asks the browser.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { open, useBrowser } from "../support/browser.mjs";

const site = useBrowser({ features: ["WebMCP"] });

const NAMES = [
  "list_flows",
  "list_pages",
  "list_standards",
  "open_page",
  "read_page",
  "search_guide",
];

test("Chromium lists the six tools of a page, as it ordered them", async () => {
  const page = await (await site.context()).newPage();
  for (const path of ["/", "/flows/dpop/", "/search/"]) {
    await open(page, site.url(path));
    const tools = await page.evaluate(async () =>
      (await document.modelContext.getTools()).map((t) => t.name),
    );
    assert.deepEqual(tools, NAMES, path);
  }
  await page.context().close();
});

test("Chromium runs a tool and gives back what it returned, as JSON", async () => {
  const page = await (await site.context()).newPage();
  await open(page, site.url("/"));
  const answer = await page.evaluate(async () => {
    const tools = await document.modelContext.getTools();
    const tool = tools.find((t) => t.name === "list_standards");
    const input = { name: "9449" };
    // Chrome 158 takes the input as an object, as the draft does. Chrome
    // 153, the headless shell continuous integration runs, takes it as JSON
    // text and refuses an object. Either way the tool is given the object.
    try {
      return await document.modelContext.executeTool(tool, input);
    } catch {
      return document.modelContext.executeTool(tool, JSON.stringify(input));
    }
  });
  const { standards } = JSON.parse(answer);
  assert.deepEqual(
    standards.map((s) => s.ref),
    ["RFC 9449"],
  );
  await page.context().close();
});
