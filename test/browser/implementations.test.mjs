// The directory shows every reviewed summary. Search and group filters narrow
// the view, while scripts-off and print readers keep all the summaries.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { publishProfile } from "../../src/data/implementations/model.ts";
import { entriesFor } from "../../src/data/implementations/names.ts";
import { profiles } from "../../src/data/implementations/records.ts";
import {
  open as arrive,
  drawAll,
  frames,
  useBrowser,
} from "../support/browser.mjs";
import { FLOWS } from "../support/site.mjs";

const site = useBrowser();
const records = ".evidence-record:visible";

/**
 * Opens a page with every record of the directory laid out: these tests ask
 * which records and entries it shows, and not when the browser lays one out.
 * The test of what is put off opens the page as it is, with `arrive`.
 */
const open = async (page, url) => {
  await arrive(page, url);
  await drawAll(page);
};

test("the compact directory, full record and flow guide connect without JavaScript", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  assert.equal(
    await page
      .getByRole("search", { name: "Implementation directory" })
      .count(),
    0,
  );
  const ids = await page
    .locator(records)
    .evaluateAll((rows) => rows.map((row) => row.id).sort());
  assert.deepEqual(ids, FLOWS.map((path) => path.split("/")[2]).sort());
  const dpop = page.locator("#dpop");
  assert.equal(await dpop.getByRole("heading").getByRole("link").count(), 0);
  assert.equal(
    await dpop.locator(".evidence-actions").getByRole("link").count(),
    2,
  );
  assert.equal(
    await dpop
      .getByRole("link", { name: "See the flow for DPoP" })
      .getAttribute("href"),
    "/flows/dpop/",
  );
  // Check all entries, including products and reports that used to be omitted.
  const actual = await page
    .locator(".evidence-overview .evidence-examples li")
    .evaluateAll((items) =>
      items
        .map((item) => ({
          href: item.querySelector("a").getAttribute("href"),
          summary: item
            .querySelector(".evidence-example-summary")
            .textContent.trim(),
        }))
        .sort((a, b) => a.href.localeCompare(b.href)),
    );
  const expected = profiles
    .map(publishProfile)
    .flatMap((profile) =>
      [...profile.implementations, ...profile.deployments].map((entry) => ({
        href: `/implementations/${profile.slug}/#field-${entry.id}`,
        summary: entry.summary,
      })),
    )
    .sort((a, b) => a.href.localeCompare(b.href));
  assert.deepEqual(actual, expected);
  assert.doesNotMatch(
    await dpop.textContent(),
    /examples shown|entries reviewed/,
  );
  await Promise.all([
    page.waitForURL(site.url("/implementations/dpop/")),
    dpop
      .getByRole("link", { name: "Sources and review details for DPoP" })
      .click(),
  ]);
  assert.match(page.url(), /\/implementations\/dpop\/$/);
  assert.ok(
    await page
      .getByRole("heading", {
        level: 1,
        name: "DPoP implementations and deployment reports",
      })
      .isVisible(),
  );
  const options = page.getByRole("region", { name: "Implementation evidence" });
  const spring = options.locator("#field-dpop-spring");
  assert.ok(
    await spring
      .getByRole("heading", { level: 3, name: "Spring Security" })
      .isVisible(),
  );
  assert.match(await spring.textContent(), /Limits\./);
  assert.ok(
    await spring
      .getByRole("link", { name: "DPoPAuthenticationProvider" })
      .isVisible(),
  );
  assert.match(
    await page
      .getByRole("region", { name: "Deployment reports" })
      .textContent(),
    /Norsk helsenett/,
  );

  await Promise.all([
    page.waitForURL(site.url("/flows/dpop/")),
    page.getByRole("link", { name: "How DPoP works" }).click(),
  ]);
  assert.match(page.url(), /\/flows\/dpop\/$/);
  assert.ok(
    await page
      .getByRole("heading", { name: "Step by step", exact: true })
      .isVisible(),
  );
  const summary = page.locator("#in-the-field");
  assert.equal(
    await summary
      .getByRole("link", { name: "Sources and review details" })
      .getAttribute("href"),
    "/implementations/dpop/",
  );
  const springCard = summary.getByRole("link", {
    name: /^Spring Security\b/,
  });
  assert.equal(
    await springCard.getAttribute("href"),
    "/implementations/dpop/#field-dpop-spring",
  );
  assert.equal(await page.locator("#field-dpop-spring").count(), 0);
  await Promise.all([
    page.waitForURL(site.url("/implementations/dpop/#field-dpop-spring")),
    springCard.click(),
  ]);
  assert.match(page.url(), /\/implementations\/dpop\/#field-dpop-spring$/);
  assert.ok(
    await page
      .locator(":target")
      .getByRole("heading", { name: "Spring Security", exact: true })
      .isVisible(),
  );
});

test("search links to exact entries and keeps product and role together", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const input = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  const count = page.getByRole("status");

  await input.fill("dpop keycloak client library");
  assert.equal(await count.textContent(), "0 flows shown");
  assert.match(
    await page.locator(".evidence-empty:visible").textContent(),
    /No flows match/,
  );

  // A role in the flow’s description must not become a product’s role.
  await input.fill("ciba openid-client authorization server");
  assert.equal(await count.textContent(), "0 flows shown");
  await input.fill("ciba openid-client client library");
  assert.equal(await count.textContent(), "1 flow shown");
  assert.equal(
    await page
      .getByRole("link", { name: "openid-client", exact: true })
      .getAttribute("href"),
    "/implementations/ciba/#field-ciba-openid-client",
  );

  await input.fill("dpop spring resource-server verifier");
  assert.equal(await count.textContent(), "1 flow shown");
  assert.equal(await page.locator(records).first().getAttribute("id"), "dpop");
  await Promise.all([
    page.waitForURL(site.url("/implementations/dpop/#field-dpop-spring")),
    page.getByRole("link", { name: "Spring Security", exact: true }).click(),
  ]);
  assert.match(page.url(), /\/implementations\/dpop\/#field-dpop-spring$/);
  assert.ok(
    await page
      .locator(":target")
      .getByRole("heading", { name: "Spring Security" })
      .isVisible(),
  );
});

test("directory search resets from the keyboard and print shows the full overview", async (t) => {
  const ctx = await site.context({
    viewport: { width: 320, height: 650 },
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const input = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  // The search is the only box: it suggests products, and nothing else does.
  assert.equal(await page.getByRole("combobox").count(), 1);
  assert.equal(await page.getByRole("textbox").count(), 0);
  const count = page.getByRole("status");
  await input.fill("no matching implementation");
  assert.equal(await count.textContent(), "0 flows shown");
  await page.locator(".evidence-facets summary").press("Enter");
  await page.getByRole("checkbox", { name: /^Cross-cutting/ }).check();
  await page.getByRole("button", { name: "Clear filters" }).press("Enter");
  assert.equal(await count.textContent(), `${FLOWS.length} flows shown`);
  assert.equal(await input.inputValue(), "");
  assert.equal(await page.locator(".evidence-empty").isVisible(), false);
  assert.ok(await input.evaluate((el) => el === document.activeElement));

  await page.getByRole("checkbox", { name: /^Cross-cutting/ }).check();
  await input.fill("dpop spring");
  assert.equal(await page.locator(records).count(), 1);
  assert.equal(await page.locator(".evidence-matches:visible").count(), 1);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(records).count(), FLOWS.length);
  assert.equal(await page.locator(".evidence-matches:visible").count(), 0);
  // A flow outside the review says “Not reviewed” and has no overview to show.
  assert.equal(
    await page.locator(".evidence-overview:visible").count(),
    profiles.length,
  );
  assert.equal(
    await page
      .locator(".evidence-overview .evidence-examples li:visible")
      .count(),
    profiles
      .map(publishProfile)
      .reduce(
        (total, profile) =>
          total + profile.implementations.length + profile.deployments.length,
        0,
      ),
  );
  assert.equal(await input.isVisible(), false);
  assert.equal(await count.isVisible(), false);
});

test("search shows every matching entry, including when the query names the flow", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const input = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  await input.fill("dpop authorization server");
  const matches = page.locator("#dpop .evidence-matches");
  assert.deepEqual(
    (await matches.getByRole("link").allTextContents())
      .map((name) => name.trim())
      .sort(),
    publishProfile(profiles.find((p) => p.slug === "dpop"))
      .implementations.filter((e) => /authorization server/i.test(e.role))
      .map((e) => e.product)
      .sort(),
  );
  await input.fill("dpop");
  for (const product of [
    "Keycloak",
    "oauth4webapi",
    "Spring Security",
    "Auth0",
    "Curity Identity Server",
    "Norsk helsenett",
  ]) {
    assert.ok(
      await matches
        .getByRole("link", { name: new RegExp(product) })
        .isVisible(),
      product,
    );
  }
});

test("flow sections and recommendation results lead to their implementation records", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/flows/dpop/"));
  await page.getByRole("button", { name: /Sections on this page/ }).click();
  await page
    .locator("#here-menu")
    .getByRole("link", {
      name: "Implementations and deployment reports",
      exact: true,
    })
    .click();
  assert.match(page.url(), /#implementation-evidence$/);
  // the heading is not a link to anything else; the link every section heading
  // has to its own address is not one of these
  assert.equal(
    await page.locator(":target a:not(section-link > a)").count(),
    0,
  );
  await page
    .getByRole("region", {
      name: "Implementations and deployment reports",
      exact: true,
    })
    .getByRole("link", { name: "Sources and review details" })
    .click();
  assert.match(page.url(), /\/implementations\/dpop\/$/);
  assert.equal(
    await page
      .getByRole("navigation", { name: "You are here" })
      .getByRole("link", { name: "Implementations", exact: true })
      .getAttribute("href"),
    "/implementations/",
  );
  await page
    .getByRole("link", {
      name: "Browse implementations across all flows",
      exact: true,
    })
    .click();
  assert.match(page.url(), /\/implementations\/$/);

  // The workload guide already has its own implementation section and fragment.
  await open(
    page,
    site.url("/flows/workload-identity-federation/#implementations"),
  );
  assert.equal(await page.locator("#implementations").count(), 1);
  assert.equal(
    await page.locator("#implementations").textContent(),
    "Real implementations",
  );
  assert.equal(await page.locator("#implementation-evidence").count(), 1);

  await open(page, site.url("/guide/?principal=user"));
  const recommendation = page.locator(".dg-group li").filter({
    has: page.locator('a.dg-flow[href="/flows/authorization-code-pkce/"]'),
  });
  await recommendation
    .getByRole("link", { name: /See implementations for/ })
    .click();
  assert.match(page.url(), /\/implementations\/authorization-code-pkce\/$/);
});

test("scriptless navigation keeps flow cards focused and exposes implementations elsewhere", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/"));
  await page
    .locator("main")
    .getByRole("link", { name: /^Implementations/ })
    .click();
  assert.match(page.url(), /\/implementations\/$/);
  await open(page, site.url("/flows/"));
  assert.equal(await page.locator(".fl-cell a").count(), FLOWS.length);
  await page.locator('.flow-card[href="/flows/dpop/"]').click();
  assert.match(page.url(), /\/flows\/dpop\/$/);
  await open(page, site.url("/deployments/kubernetes/"));
  const next = page.locator(".way-on");
  const evidence = next.getByRole("link", { name: /See implementations for/ });
  assert.ok((await evidence.count()) > 0);
  assert.ok(await evidence.first().isVisible());
  await evidence.first().click();
  assert.match(page.url(), /\/implementations\/[^/]+\/$/);
});

test("flow evidence follows the standards and links to the full review beneath its heading", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  for (const slug of ["authorization-code-pkce", "dpop"]) {
    await open(page, site.url(`/flows/${slug}/`));
    const summary = page.getByRole("region", {
      name: "Implementations and deployment reports",
      exact: true,
    });
    assert.equal(await page.locator(".intro .evidence-summary").count(), 0);
    assert.ok(
      await summary.evaluate((section) => {
        const standards = document.querySelector(
          'section[aria-labelledby="standards"]',
        );
        const related = document.querySelector(
          'section[aria-labelledby="related"]',
        );
        return (
          Boolean(
            standards.compareDocumentPosition(section) &
              Node.DOCUMENT_POSITION_FOLLOWING,
          ) &&
          Boolean(
            section.compareDocumentPosition(related) &
              Node.DOCUMENT_POSITION_FOLLOWING,
          )
        );
      }),
    );
    const copy = await summary.textContent();
    assert.doesNotMatch(
      copy,
      /Reviewed examples from this record|Evidence reviewed|does not measure how widely|This record includes no/,
    );
    assert.ok(
      await summary.evaluate(
        (section) =>
          section.querySelector("h2").nextElementSibling.querySelector("a")
            ?.textContent === "Sources and review details",
      ),
    );
    assert.doesNotMatch(
      copy,
      /documented options|\d+ (entries|operators|named operators)/,
    );
    assert.match(copy, /Client library/);
    if (slug === "dpop") assert.match(copy, /Norsk helsenett/);
  }
  await open(page, site.url("/implementations/"));
  const unreported = profiles
    .map(publishProfile)
    .find((p) => p.deployments.length === 0 && p.implementations.length > 0);
  assert.ok(unreported, "a reviewed flow with no deployment report");
  const overview = await page
    .locator(`#${unreported.slug} .evidence-overview`)
    .textContent();
  assert.ok(overview.includes(unreported.implementations[0].product));
  assert.match(overview, /No report included in this review/);
  assert.doesNotMatch(overview, /None found|No production report found/);
});

test("example cards and compact lists keep roles visible and link to the exact entries without scripts", async (t) => {
  for (const width of [1280, 390]) {
    const ctx = await site.context({
      viewport: { width, height: 900 },
      javaScriptEnabled: false,
    });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    for (const [path, selector] of [
      ["/flows/mcp-authorization/", ".evidence-summary"],
      ["/implementations/", "#mcp-authorization"],
    ]) {
      await open(page, site.url(path));
      const examples = page.locator(selector);
      const products = examples.getByRole("list", {
        name: path.startsWith("/flows/")
          ? "Reviewed implementations and deployment reports"
          : "Implementations from the record",
      });
      assert.equal(
        await products
          .getByRole("link", {
            name: /^(Claude Code|Workers OAuth Provider)\b/,
          })
          .count(),
        2,
      );
      const workers = products.getByRole("listitem").filter({
        has: page.getByRole("link", {
          name: /^Workers OAuth Provider\b/,
        }),
      });
      assert.ok(
        await workers
          .getByText("Authorization and resource-server library", {
            exact: true,
          })
          .isVisible(),
      );
      assert.equal(
        await workers.getByRole("link").getAttribute("href"),
        "/implementations/mcp-authorization/#field-mcp-cloudflare",
      );
      const rolePosition = await workers
        .locator(".evidence-example-role")
        .boundingBox();
      const namePosition = await workers
        .locator(".evidence-example-name")
        .boundingBox();
      assert.ok(
        rolePosition.y >= namePosition.y + namePosition.height,
        "role reads beneath its product name",
      );
      if (path.startsWith("/flows/")) {
        const kind = workers.locator(".evidence-example-kind");
        assert.equal(await kind.textContent(), "Implementation");
        assert.ok(
          (await kind.boundingBox()).y >= rolePosition.y + rolePosition.height,
          "type follows the visible role",
        );
      }
      await Promise.all([
        page.waitForURL(
          site.url("/implementations/mcp-authorization/#field-mcp-claude-code"),
        ),
        products.getByRole("link", { name: /^Claude Code\b/ }).click(),
      ]);
      assert.match(
        page.url(),
        /\/implementations\/mcp-authorization\/#field-mcp-claude-code$/,
      );
      assert.ok(
        await page
          .locator(":target")
          .getByRole("heading", { name: "Claude Code", exact: true })
          .isVisible(),
      );

      await open(page, site.url(path));
      const report = page.locator(selector).getByRole("list", {
        name: path.startsWith("/flows/")
          ? "Reviewed implementations and deployment reports"
          : "Deployment reports from the record",
      });
      assert.ok(
        await report
          .getByText("Hosted remote MCP service", { exact: true })
          .isVisible(),
      );
      await Promise.all([
        page.waitForURL(
          site.url("/implementations/mcp-authorization/#field-mcp-stripe"),
        ),
        report.getByRole("link", { name: /^Stripe\b/ }).click(),
      ]);
      assert.match(
        page.url(),
        /\/implementations\/mcp-authorization\/#field-mcp-stripe$/,
      );
      assert.ok(
        await page
          .locator(":target")
          .getByRole("heading", { name: "Stripe", exact: true })
          .isVisible(),
      );
    }
  }
});

test("flow cards include every implementation and deployment entry from the full record", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  for (const slug of ["dpop", "device-authorization"]) {
    await open(page, site.url(`/implementations/${slug}/`));
    const entries = await page
      .locator(
        'section[aria-labelledby="field-implementations"] .evidence-entry, section[aria-labelledby="field-production"] .evidence-entry',
      )
      .evaluateAll((items) =>
        items.map((item) => ({
          id: item.id,
          name: item.querySelector("h3").textContent.trim(),
          summary: item
            .querySelector(".evidence-entry-summary")
            .textContent.trim(),
          kind:
            item.closest("section").getAttribute("aria-labelledby") ===
            "field-production"
              ? "Deployment report"
              : "Implementation",
        })),
      );
    await open(page, site.url(`/flows/${slug}/`));
    const cards = page.locator(".evidence-summary .evidence-examples li");
    const actual = await cards.evaluateAll((items) =>
      items.map((item) => ({
        id: item.querySelector("a").hash.slice(1),
        name: item.querySelector(".evidence-example-name").textContent.trim(),
        summary: item
          .querySelector(".evidence-example-summary")
          .textContent.trim(),
        kind: item.querySelector(".evidence-example-kind").textContent.trim(),
      })),
    );
    assert.deepEqual(actual, entries, slug);
    await Promise.all([
      page.waitForURL(
        site.url(`/implementations/${slug}/#${entries.at(-1).id}`),
      ),
      cards.last().locator(".evidence-example-summary").click(),
    ]);
    assert.equal(new URL(page.url()).hash, `#${entries.at(-1).id}`);
    assert.ok(
      await page
        .locator(":target")
        .getByRole("heading", { name: entries.at(-1).name, exact: true })
        .isVisible(),
    );
  }
});

for (const viewport of [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width}px: group filters combine selections, intersect search and restore from the URL`, async (t) => {
    const ctx = await site.context({ viewport });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await open(page, site.url("/implementations/"));
    const facets = page.locator(".evidence-facets");
    const input = page.getByRole("combobox", {
      name: "Search by flow, product or role",
    });
    const groupIds = async () =>
      page
        .locator(".evidence-group:visible")
        .evaluateAll((groups) => groups.map((group) => group.dataset.group));
    assert.equal(await groupIds().then((ids) => ids.length), 6);
    if (viewport.width < 986) {
      assert.equal(await facets.getAttribute("open"), null);
      assert.ok(await input.isVisible());
      await facets.locator("summary").press("Enter");
    }
    assert.equal(await facets.getByRole("checkbox").count(), 6);
    const groupCounts = () =>
      facets
        .locator("[data-count-for]")
        .evaluateAll((counters) =>
          Object.fromEntries(
            counters.map((counter) => [
              counter.dataset.countFor,
              Number(
                counter.querySelector(".evidence-group-total").textContent,
              ),
            ]),
          ),
        );
    const totals = await groupCounts();
    const onlyDpop = Object.fromEntries(
      Object.keys(totals).map((group) => [
        group,
        group === "cross-cutting" ? 1 : 0,
      ]),
    );
    await input.fill("dpop");
    assert.ok((await page.locator("#dpop .evidence-matches li").count()) > 1);
    assert.deepEqual(
      await groupCounts(),
      onlyDpop,
      "several matching entries count as one flow",
    );
    assert.equal(
      await facets.getByRole("checkbox").count(),
      6,
      "zero-count groups stay visible",
    );
    assert.equal(await facets.locator("input:disabled").count(), 0);
    await input.fill("");
    assert.deepEqual(await groupCounts(), totals);
    await page
      .getByRole("checkbox", { name: /^Get access on behalf of a user/ })
      .check();
    assert.deepEqual(await groupIds(), ["human-present"]);
    await page.getByRole("checkbox", { name: /^Cross-cutting/ }).check();
    assert.deepEqual(await groupIds(), ["human-present", "cross-cutting"]);
    await input.fill("dpop spring");
    assert.equal(await page.locator(records).count(), 1);
    assert.deepEqual(await groupIds(), ["cross-cutting"]);
    assert.deepEqual(await groupCounts(), onlyDpop);
    assert.deepEqual(new URL(page.url()).searchParams.getAll("group"), [
      "human-present",
      "cross-cutting",
    ]);
    assert.equal(new URL(page.url()).searchParams.get("q"), "dpop spring");
    await open(page, page.url());
    assert.equal(await input.inputValue(), "dpop spring");
    assert.deepEqual(
      await groupCounts(),
      onlyDpop,
      "counts restore with the saved search",
    );
    assert.ok(
      await page
        .getByRole("checkbox", { name: /^Get access on behalf of a user/ })
        .isChecked(),
    );
    assert.ok(
      await page.getByRole("checkbox", { name: /^Cross-cutting/ }).isChecked(),
    );
    assert.equal(await page.locator(records).count(), 1);
    if (viewport.width < 986)
      assert.notEqual(await facets.getAttribute("open"), null);
    await page.getByRole("checkbox", { name: /^Cross-cutting/ }).uncheck();
    assert.equal(await page.locator(records).count(), 0);
    assert.ok(await page.locator(".evidence-empty").isVisible());
    assert.deepEqual(
      await groupCounts(),
      onlyDpop,
      "an unselected group retains its search count",
    );
    await input.fill("");
    assert.deepEqual(
      await groupCounts(),
      totals,
      "clearing only the text restores every group total",
    );
    assert.deepEqual(await groupIds(), ["human-present"]);
    await input.fill("no matching implementation");
    assert.ok(Object.values(await groupCounts()).every((count) => count === 0));
    assert.equal(await facets.getByRole("checkbox").count(), 6);
    await page.getByRole("button", { name: "Clear filters" }).press("Enter");
    assert.deepEqual(await groupCounts(), totals);
    assert.equal(await input.inputValue(), "");
    assert.equal(await facets.locator("input:checked").count(), 0);
    assert.equal(await page.locator(records).count(), FLOWS.length);
    assert.equal(new URL(page.url()).search, "");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  });

  test(`${viewport.width}px: product search replaces summaries with qualified matches and restores them when cleared`, async (t) => {
    const ctx = await site.context({ viewport });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await open(page, site.url("/implementations/"));
    await page
      .getByRole("combobox", { name: "Search by flow, product or role" })
      .fill("keycloak");
    const mcp = page.locator("#mcp-authorization");
    assert.ok(!(await mcp.locator(".evidence-overview").isVisible()));
    assert.equal(
      await mcp.getByRole("link", { name: "Claude Code", exact: true }).count(),
      0,
    );
    assert.equal(
      await mcp.getByRole("link", { name: "Stripe", exact: true }).count(),
      0,
    );
    assert.ok(
      await mcp
        .getByRole("link", { name: "See the flow for MCP authorization" })
        .isVisible(),
    );
    assert.ok(
      await mcp
        .getByRole("link", {
          name: "Sources and review details for MCP authorization",
        })
        .isVisible(),
    );
    const match = mcp.locator(".evidence-matches");
    assert.equal(await match.getByRole("link").count(), 1);
    assert.ok(
      await match.locator(".evidence-example-qualification").isVisible(),
    );
    assert.match(
      await match.textContent(),
      /Keycloak[\s\S]*Authorization server[\s\S]*Experimental/,
    );
    await match.getByRole("link", { name: "Keycloak", exact: true }).click();
    assert.match(
      page.url(),
      /\/implementations\/mcp-authorization\/#field-mcp-keycloak$/,
    );
    assert.match(await page.locator(":target").textContent(), /Experimental/);

    await open(page, site.url("/implementations/"));
    const input = page.getByRole("combobox", {
      name: "Search by flow, product or role",
    });
    await input.fill("keycloak");
    if (viewport.width < 986)
      await page.locator(".evidence-facets summary").click();
    await page.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(await page.locator(records).count(), FLOWS.length);
    assert.equal(await page.locator(".evidence-matches:visible").count(), 0);
    assert.ok(
      await mcp
        .getByRole("link", { name: "Claude Code", exact: true })
        .isVisible(),
    );
    assert.ok(
      await mcp.getByRole("link", { name: "Stripe", exact: true }).isVisible(),
    );
    assert.equal(await mcp.getAttribute("data-matching"), null);
  });
}

test("material qualifications accompany product and report names without JavaScript", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  for (const path of ["/flows/web-bot-auth/", "/implementations/"]) {
    await open(page, site.url(path));
    const scope = path.startsWith("/flows/")
      ? page.locator(".evidence-summary")
      : page.locator("#web-bot-auth");
    const cloudflare = scope.getByRole("listitem").filter({
      has: page.getByRole("link", {
        name: /^Cloudflare Verified Bots\b/,
      }),
    });
    assert.ok(
      await cloudflare.locator(".evidence-example-qualification").isVisible(),
    );
    assert.match(
      await cloudflare.textContent(),
      /Rejects the format this guide illustrates/,
    );
    const google = scope.getByRole("listitem").filter({
      has: page.getByRole("link", { name: /^Google-Agent\b/ }),
    });
    assert.ok(
      await google.locator(".evidence-example-qualification").isVisible(),
    );
    assert.match(await google.textContent(), /Experimental signing/);
    assert.match(
      await google.textContent(),
      /Uses an origin where this guide uses the key-set URL/,
    );
  }
  await open(page, site.url("/flows/gnap/"));
  const sunet = page
    .locator(".evidence-summary li")
    .filter({ has: page.getByRole("link", { name: /^SUNET Auth Server\b/ }) });
  assert.match(
    await sunet.locator(".evidence-example-summary").textContent(),
    /accepts HTTP Message Signatures and issues a key-bound access token/,
  );
  const sunetLimit = sunet.locator(".evidence-example-qualification");
  assert.ok(await sunetLimit.isVisible());
  assert.equal(
    await sunetLimit.textContent(),
    "No RFC 9767 token introspection.",
  );
  await open(page, site.url("/flows/wimse-workload-tokens/"));
  const goSpiffe = page
    .locator(".evidence-summary li")
    .filter({ has: page.getByRole("link", { name: /^go-spiffe\b/ }) });
  const proofLimit = goSpiffe.locator(".evidence-example-qualification");
  assert.ok(await proofLimit.isVisible());
  assert.match(
    await proofLimit.textContent(),
    /Experimental proof verification .*Replay protection is opt-in/,
  );
  await open(page, site.url("/flows/agent-to-agent/"));
  const eon = page
    .locator(".evidence-summary li")
    .filter({ has: page.getByRole("link", { name: /^Eon\b/ }) });
  assert.match(await eon.textContent(), /Eon reported using A2A 0.3/);
});

test("a flow fragment reveals a record excluded by saved filters", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(
    page,
    site.url("/implementations/?group=human-present&q=cognito#dpop"),
  );
  assert.ok(await page.locator("#dpop").isVisible());
  assert.equal(
    await page.locator(".evidence-controls input:checked").count(),
    0,
  );
  assert.equal(new URL(page.url()).search, "");
  assert.equal(new URL(page.url()).hash, "#dpop");
});

// A record out of the window is not laid out until the reader comes near, so
// the ones above a link's target have only an estimated height when it is followed.
for (const viewport of [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
])
  test(`${viewport.width}px: a link to a record far down the directory lands on it, and print draws them all`, async (t) => {
    const ctx = await site.context({ viewport, reducedMotion: "reduce" });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await arrive(page, site.url("/implementations/"));
    const drawn = () =>
      page.$$eval(".evidence-record", (all) =>
        all.map((el) =>
          el.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
        ),
      );
    assert.ok((await drawn()).includes(false), "every record is laid out");
    const id = await page
      .locator(".evidence-record")
      .nth(-2)
      .getAttribute("id");
    const gap = () =>
      page.evaluate(
        (id) =>
          document.getElementById(id).getBoundingClientRect().top -
          document.querySelector(".site-header").getBoundingClientRect().bottom,
        id,
      );
    const lands = async (how) => {
      await frames(page);
      const at = await gap();
      assert.ok(at >= 0 && at < 48, `${how}: ${at}px below the header`);
    };
    await page.evaluate((id) => {
      location.hash = id;
    }, id);
    await lands("from the top of the page");
    await arrive(page, site.url(`/implementations/?from=elsewhere#${id}`));
    await lands("from another page");
    await page.emulateMedia({ media: "print" });
    await frames(page);
    assert.ok(!(await drawn()).includes(false), "print leaves a record out");
  });

// A specification from outside the flow, named in an entry, previews its
// tracker entry and leads to it, with or without scripts.
for (const javaScriptEnabled of [false, true])
  test(`a specification named in an entry leads to the tracker ${javaScriptEnabled ? "with" : "without"} JavaScript`, async (t) => {
    const ctx = await site.context({
      javaScriptEnabled,
      reducedMotion: "reduce",
    });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await open(page, site.url("/implementations/token-exchange/"));
    const named = page.locator(
      '.evidence-entry a.spec[href="/standards/#rfc7523"]',
    );
    assert.equal(await named.count(), 1);
    assert.equal(await named.textContent(), "RFC 7523");
    if (javaScriptEnabled) {
      await named.scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
      await named.hover();
      const tip = page.locator("#term-tip");
      assert.ok(
        await tip.evaluate((el) => el.matches(":popover-open")),
        "no preview",
      );
      assert.equal(
        await tip.locator(".term-tip-name").textContent(),
        "JWT Client Authentication and Grants",
      );
    }
    await Promise.all([
      page.waitForURL(site.url("/standards/#rfc7523")),
      named.press("Enter"),
    ]);
  });

const published = profiles.map(publishProfile);
/**
 * Choose one of the search's suggestions, as a browser does when a reader picks
 * an option of its list: it puts the option's value in the box and says so.
 */
const suggest = (input, value) =>
  input.evaluate((element, chosen) => {
    element.value = chosen;
    element.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        inputType: "insertReplacementText",
        data: chosen,
      }),
    );
  }, value);
/**
 * The flows a chosen name has implementation entries in, and the parties they
 * fill there: the product under each name the records give it, or everything
 * its maker makes.
 */
const productIn = (name) => {
  const chosen = new Set(
    entriesFor(
      name,
      published.flatMap((profile) => profile.implementations),
    ),
  );
  const flows = new Map();
  for (const profile of published)
    for (const entry of profile.implementations) {
      if (!chosen.has(entry.id)) continue;
      flows.set(profile.slug, [
        ...new Set([...(flows.get(profile.slug) ?? []), ...entry.parties]),
      ]);
    }
  return flows;
};

test("a product chosen from the search's suggestions keeps the flows it is in, and says which part it fills", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const search = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  const yours = page.getByRole("group", { name: "Your products" });
  const expected = productIn("Keycloak");
  assert.ok(expected.size > 2, "Keycloak is in several flows");
  assert.ok(
    (await search.getAttribute("aria-describedby"))
      .split(" ")
      .includes(await page.locator(".evidence-search-hint").getAttribute("id")),
    "the search says what choosing a suggestion does",
  );
  assert.equal(
    await page
      .locator(
        `datalist#${await search.getAttribute("list")} option[value="Keycloak"]`,
      )
      .count(),
    1,
  );
  assert.equal(await yours.count(), 0, "no products until one is chosen");

  // Words typed stay a search, Enter included.
  const add = page.getByRole("button", {
    name: "Add “Keycloak” to your products",
  });
  await search.fill("keyc");
  assert.equal(await add.count(), 0, "nothing to add for part of a name");
  await search.fill("keycloak");
  await search.press("Enter");
  assert.equal(await search.inputValue(), "keycloak");
  assert.equal(await yours.count(), 0);
  assert.doesNotMatch(page.url(), /product=/);
  assert.equal(await page.locator(".evidence-stack:visible").count(), 0);
  // A name typed in full is offered, as choosing its own suggestion changes nothing.
  assert.ok(await add.isVisible());

  await suggest(search, "Keycloak");
  assert.equal(await search.inputValue(), "", "the box empties once added");
  assert.ok(
    await yours
      .getByRole("checkbox", { name: "Keycloak", exact: true })
      .isChecked(),
  );
  assert.match(page.url(), /[?&]product=Keycloak(&|$)/);
  assert.doesNotMatch(page.url(), /[?&]q=/);
  assert.equal(
    await page.getByRole("status").textContent(),
    `${expected.size} flows shown`,
  );
  const shown = await page
    .locator(records)
    .evaluateAll((rows) => rows.map((row) => row.id).sort());
  assert.deepEqual(shown, [...expected.keys()].sort());

  for (const [slug, parties] of expected) {
    const record = page.locator(`#${slug}`);
    const labels = JSON.parse(await record.getAttribute("data-parties"));
    const filled = await record
      .locator(".evidence-stack-parts > div")
      .evaluateAll((rows) =>
        rows
          .filter((row) => row.querySelector("dd a"))
          .map((row) => row.querySelector("dt").textContent),
      );
    assert.deepEqual(
      filled.sort(),
      parties.map((id) => labels.find((p) => p.id === id).label).sort(),
      slug,
    );
    assert.match(
      await record.locator(".evidence-stack-caveat").textContent(),
      /^Each product documents its own part\. Listing products in different parts does not establish that they were tested together\./,
      slug,
    );
  }
});

test("chosen products come back from the address, a part none fills says so, and clearing drops them", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(
    page,
    site.url("/implementations/?product=Keycloak&product=Auth0"),
  );
  const flows = new Set([
    ...productIn("Keycloak").keys(),
    ...productIn("Auth0").keys(),
  ]);
  assert.equal(
    await page.getByRole("status").textContent(),
    `${flows.size} flows shown`,
  );
  assert.ok(
    (await page.locator(".evidence-stack:visible .evidence-none").count()) > 0,
    "some part of some flow is filled by neither",
  );
  const gaps = await page
    .locator(".evidence-stack:visible .evidence-none")
    .allTextContents();
  assert.ok(gaps.every((text) => text === "None of your products"));

  await page.getByRole("checkbox", { name: "Auth0", exact: true }).uncheck();
  assert.equal(
    await page.getByRole("status").textContent(),
    `${productIn("Keycloak").size} flows shown`,
  );
  assert.doesNotMatch(page.url(), /product=Auth0/);
  assert.match(page.url(), /[?&]hidden=Auth0(&|$)/, "unticked, still listed");

  // A name no record gives is not added: it stays a search.
  const search = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  await suggest(search, "No such product");
  assert.equal(
    await page.locator('input[name="product"]').count(),
    2,
    "only the two products from the address",
  );
  assert.equal(await search.inputValue(), "No such product");
  assert.equal(await page.getByRole("status").textContent(), "0 flows shown");

  await page.getByRole("button", { name: "Clear filters" }).click();
  assert.equal(await page.locator('input[name="product"]').count(), 0);
  assert.equal(await page.locator(".evidence-stack:visible").count(), 0);
  assert.equal(
    await page.getByRole("group", { name: "Your products" }).count(),
    0,
  );
  assert.equal(
    await page.getByRole("status").textContent(),
    `${FLOWS.length} flows shown`,
  );
});

test("an unticked product stays in the list after a reload, and a removed one does not", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(
    page,
    site.url("/implementations/?product=Keycloak&product=Auth0&product=Okta"),
  );
  const yours = page.getByRole("group", { name: "Your products" });
  const status = page.getByRole("status");
  const listed = () =>
    yours
      .getByRole("checkbox")
      .evaluateAll((boxes) => boxes.map((box) => [box.value, box.checked]));

  await yours.getByRole("checkbox", { name: "Auth0", exact: true }).uncheck();
  await open(page, page.url());
  assert.deepEqual(await listed(), [
    ["Keycloak", true],
    ["Auth0", false],
    ["Okta", true],
  ]);
  const shownBoth = new Set([
    ...productIn("Keycloak").keys(),
    ...productIn("Okta").keys(),
  ]).size;
  assert.equal(await status.textContent(), `${shownBoth} flows shown`);
  // ticking it again shows it again
  await yours.getByRole("checkbox", { name: "Auth0", exact: true }).check();
  assert.match(page.url(), /[?&]product=Auth0(&|$)/);
  assert.doesNotMatch(page.url(), /hidden=/);

  // Each product has a button, named for it, that takes it off the list from
  // the keyboard, and focus moves to the next product's button.
  const remove = yours.getByRole("button", { name: "Remove Auth0" });
  await remove.focus();
  await page.keyboard.press("Enter");
  assert.deepEqual(await listed(), [
    ["Keycloak", true],
    ["Okta", true],
  ]);
  assert.ok(
    await yours
      .getByRole("button", { name: "Remove Okta" })
      .evaluate((el) => el === document.activeElement),
  );
  assert.doesNotMatch(page.url(), /Auth0/);
  assert.equal(await status.textContent(), `${shownBoth} flows shown`);
  await open(page, page.url());
  assert.deepEqual(await listed(), [
    ["Keycloak", true],
    ["Okta", true],
  ]);

  // The last one removed hides the list and returns focus to the search.
  await yours.getByRole("button", { name: "Remove Okta" }).press("Enter");
  await yours.getByRole("button", { name: "Remove Keycloak" }).press("Enter");
  assert.equal(await yours.count(), 0);
  assert.ok(
    await page
      .getByRole("combobox", { name: "Search by flow, product or role" })
      .evaluate((el) => el === document.activeElement),
  );
  assert.equal(await status.textContent(), `${FLOWS.length} flows shown`);
  assert.equal(new URL(page.url()).search, "");
});

test("a product hidden in the address is listed unticked, and shown wins when it is named both ways", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(
    page,
    site.url("/implementations/?hidden=Auth0&hidden=Keycloak&product=Keycloak"),
  );
  const yours = page.getByRole("group", { name: "Your products" });
  assert.equal(
    await yours
      .getByRole("checkbox", { name: "Auth0", exact: true })
      .isChecked(),
    false,
  );
  assert.ok(
    await yours
      .getByRole("checkbox", { name: "Keycloak", exact: true })
      .isChecked(),
  );
  assert.equal(
    await page.getByRole("status").textContent(),
    `${productIn("Keycloak").size} flows shown`,
  );
});

test("a name typed in full is added with its button, and the box empties", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const search = page.getByRole("combobox", {
    name: "Search by flow, product or role",
  });
  await search.fill("Keycloak");
  await page
    .getByRole("button", { name: "Add “Keycloak” to your products" })
    .click();
  assert.equal(await search.inputValue(), "");
  assert.ok(
    await page
      .getByRole("group", { name: "Your products" })
      .getByRole("checkbox", { name: "Keycloak", exact: true })
      .isChecked(),
  );
  assert.ok(await search.evaluate((el) => el === document.activeElement));
  assert.equal(
    await page.getByRole("button", { name: /to your products$/ }).count(),
    0,
  );
  // nor is a product already chosen offered again
  await search.fill("keycloak");
  assert.equal(
    await page.getByRole("button", { name: /to your products$/ }).count(),
    0,
  );
  assert.equal(
    await search.inputValue(),
    "keycloak",
    "the words stay a search",
  );
  assert.match(page.url(), /[?&]q=keycloak(&|$)/);
});

test("every suggestion's label starts with its own name, which Firefox shows and filters by", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/implementations/"));
  const options = await page
    .locator("#evidence-product-names option")
    .evaluateAll((all) => all.map((o) => [o.value, o.label]));
  assert.ok(options.length > 100);
  for (const [value, label] of options)
    assert.ok(label.startsWith(`${value} · `), `${value}: ${label}`);
  const labels = new Map(options);
  assert.equal(labels.get("AWS CLI v2"), "AWS CLI v2 · Amazon Web Services");
  assert.equal(
    labels.get("Amazon Web Services"),
    "Amazon Web Services · everything it makes",
  );
});

test("a choice matches a product by its names and a maker by its organization, not by words", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  const shown = () =>
    page
      .locator(records)
      .evaluateAll((rows) => rows.map((row) => row.id).sort());
  /** What each of a flow's parts is filled by, as its panel says. A product can fill several. */
  const panel = (slug) =>
    page
      .locator(`#${slug} .evidence-stack-parts > div`)
      .evaluateAll((rows) =>
        Object.fromEntries(
          rows
            .filter((row) => row.querySelector("dd a"))
            .map((row) => [
              row.querySelector("dt").textContent,
              [...row.querySelectorAll("dd a")].map((a) => a.textContent),
            ]),
        ),
      );

  // "Google" and "agent" are both in Agent Mesh's maker and in Agent
  // Development Kit's, but neither is Google-Agent.
  await open(page, site.url("/implementations/?product=Google-Agent"));
  assert.deepEqual(await shown(), ["web-bot-auth"]);
  assert.deepEqual(
    [...new Set(Object.values(await panel("web-bot-auth")).flat())],
    ["Google-Agent"],
  );

  // The device authorization record names the product "AWS CLI", for 2.22.0 and later.
  await open(page, site.url("/implementations/?product=AWS%20CLI%20v2"));
  assert.deepEqual(await shown(), [
    "authorization-code-pkce",
    "device-authorization",
  ]);
  assert.deepEqual(
    [...new Set(Object.values(await panel("device-authorization")).flat())],
    ["AWS CLI"],
  );

  // A maker is its organization: Google's open-source Agent Mesh project is not Google.
  await open(page, site.url("/implementations/?product=Google"));
  assert.deepEqual(await shown(), [
    "access-revocation",
    "agent-to-agent",
    "dpop",
    "web-bot-auth",
    "workload-identity-federation",
  ]);
});

test("the panel gives each product's release label and qualification, once", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(
    page,
    site.url(
      "/implementations/?product=oauth4webapi&product=Amazon%20Cognito%20user%20pools&product=Keycloak",
    ),
  );
  const lines = await page
    .locator("#authorization-code-pkce .evidence-stack-parts dd p")
    .allTextContents();
  for (const line of [
    "oauth4webapi · v3.x supported",
    "Amazon Cognito user pools · Stage unspecified",
    "Keycloak · Supported",
  ])
    assert.ok(lines.includes(line), `${line} in ${lines.join(" | ")}`);
  // an experimental release with a qualification: each said once
  const exchange = await page
    .locator("#cross-app-access .evidence-stack-parts dd p")
    .allTextContents();
  assert.ok(
    exchange.includes(
      "Keycloak ID-JAG receiver · Experimental receiver · Draft -01 receiver.",
    ),
    exchange.join(" | "),
  );
});

test("the panel does not say products in different parts were not tested together", async (t) => {
  const ctx = await site.context();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  // The cli/oauth record says the project tested the library with GitHub.
  await open(page, site.url("/implementations/?product=GitHub"));
  const caveat = await page
    .locator("#device-authorization .evidence-stack-caveat")
    .textContent();
  assert.match(
    caveat,
    /Listing products in different parts does not establish that they were tested together\./,
  );
  assert.doesNotMatch(caveat, /were not tested together/);
});

test("a full record says, without scripts, which parts of the flow each product fills", async (t) => {
  const ctx = await site.context({ javaScriptEnabled: false });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  for (const profile of published.filter((p) => p.implementations.length)) {
    await open(page, site.url(`/implementations/${profile.slug}/`));
    for (const entry of profile.implementations) {
      const line = await page
        .locator(`#field-${entry.id} .evidence-entry-parts`)
        .textContent();
      const words = entry.parties.length === 1 ? "Part" : "Parts";
      assert.ok(
        line.startsWith(`${words} of the flow it fills: `),
        `${entry.id}: ${line}`,
      );
      assert.equal(
        line.slice(line.indexOf(": ") + 2).split(" · ").length,
        entry.parties.length,
        entry.id,
      );
    }
  }
});
