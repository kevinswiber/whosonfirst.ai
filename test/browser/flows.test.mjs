import assert from "node:assert/strict";
import { test } from "node:test";
import { device, open, useBrowser, VIEWPORTS } from "../support/browser.mjs";

const site = useBrowser();

for (const viewport of VIEWPORTS) {
  test(`the flow search and comparison stay in sync on ${viewport.name}`, async (t) => {
    const context = await site.context(
      device(viewport, { reducedMotion: "reduce" }),
    );
    t.after(() => context.close());
    const page = await context.newPage();
    await open(page, site.url("/flows/#all"));

    const cards = page.locator(".fl-cell:visible");
    const comparison = page.getByRole("region", { name: "Side by side" });
    const rows = comparison.locator("tbody tr:visible");
    const paths = (items) =>
      items
        .getByRole("link")
        .evaluateAll((links) => links.map((link) => link.pathname).sort());
    const all = await paths(cards);

    const search = page.getByRole("searchbox");
    await search.fill("OAuth");
    const matches = await paths(cards);
    assert.ok(matches.length > 0 && matches.length < all.length);
    assert.ok(
      matches.includes("/flows/dpop/"),
      "finds DPoP through its standards",
    );
    assert.deepEqual(await paths(rows), matches);

    if (viewport.name === "phone")
      await page.getByText("Filters", { exact: true }).click();
    await page.getByRole("checkbox", { name: /^Cross-cutting/ }).check();
    const narrowed = await paths(cards);
    assert.ok(narrowed.length > 0 && narrowed.length < matches.length);
    assert.deepEqual(await paths(rows), narrowed);
    assert.ok(
      await comparison.getByText(/Search “OAuth” · Cross-cutting/).isVisible(),
    );

    await search.fill("no-matching-flow-zzzz");
    assert.equal(await rows.count(), 0);
    assert.ok(await comparison.getByText(/^No flows match/).isVisible());

    await page.emulateMedia({ media: "print" });
    assert.deepEqual(await paths(rows), all);
    await page.emulateMedia({ media: "screen" });

    await comparison.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(await search.inputValue(), "");
    assert.deepEqual(await paths(rows), all);
    const heading = comparison.getByRole("heading");
    assert.ok(
      await heading.evaluate((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return (
          element === document.activeElement &&
          top >= 0 &&
          bottom <= innerHeight
        );
      }),
    );
  });
}

test("each group of flows has a link to itself, and a link to a group the filters hide clears them", async (t) => {
  const context = await site.context({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  t.after(() => context.close());
  const page = await context.newPage();
  await open(page, site.url("/flows/"));

  const groups = await page.locator(".fl-group").evaluateAll((sections) =>
    sections.map((s) => {
      const h = s.querySelector("h3");
      return [h.id, s.querySelector("section-link a")?.getAttribute("href")];
    }),
  );
  assert.ok(groups.length > 1);
  for (const [id, href] of groups) assert.equal(href, `#${id}`, id);

  await page.getByRole("checkbox", { name: /^Cross-cutting/ }).check();
  const delegation = page.locator("#g-delegation");
  assert.equal(await delegation.isVisible(), false);
  await page.evaluate(() => {
    location.hash = "g-delegation";
  });
  await delegation.waitFor({ state: "visible" });
  assert.equal(
    await page.getByRole("checkbox", { name: /^Cross-cutting/ }).isChecked(),
    false,
  );
  assert.equal((await page.locator(".fl-cell:visible").count()) > 0, true);
});
