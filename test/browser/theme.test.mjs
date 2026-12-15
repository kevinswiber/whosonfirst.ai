// The color theme follows the system setting, live, and a theme picked with
// the footer button lasts only until the system setting next changes. The color
// a browser draws its own bar in is the page's background all the while. The
// choice is the site's: a page drawn before it was made is drawn again in it.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { frames, open, useBrowser } from "../support/browser.mjs";

const site = useBrowser();

/** How the page is drawn, the color of the browser's bar, and the choice kept. */
const look = (page) =>
  page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.body)
      .backgroundColor.match(/[\d.]+/g)
      .map(Number);
    // a browser takes the first that applies
    const bar = [...document.querySelectorAll('meta[name="theme-color"]')].find(
      (m) => !m.media || matchMedia(m.media).matches,
    );
    return {
      dark: r + g + b < 384,
      page: `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`,
      bar: bar?.content,
      picked: document.documentElement.dataset.theme ?? null,
      stored: localStorage.getItem("theme"),
    };
  });

test("theme follows the system setting, and a picked theme ends when it changes", async (t) => {
  const ctx = await site.context({
    viewport: { width: 1280, height: 900 },
    colorScheme: "light",
  });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/"));
  const steps = [];
  const step = async (name, want) => {
    await frames(page);
    const got = await look(page);
    const ok =
      got.dark === want.dark &&
      got.bar === got.page &&
      got.picked === want.picked &&
      got.stored === want.picked;
    if (!ok) steps.push(`${name}: ${JSON.stringify(got)}`);
  };
  await step("light system", { dark: false, picked: null });
  await page.emulateMedia({ colorScheme: "dark" });
  await step("system changes to dark", { dark: true, picked: null });
  await page.emulateMedia({ colorScheme: "light" });
  await page.click("button.theme");
  await step("button on a light system", { dark: true, picked: "dark" });
  await page.reload({ waitUntil: "load" });
  await step("reload keeps the choice", { dark: true, picked: "dark" });
  await page.click("button.theme");
  await step("button again: page follows", { dark: false, picked: null });
  await page.click("button.theme");
  await step("button a third time", { dark: true, picked: "dark" });
  await page.emulateMedia({ colorScheme: "dark" });
  await step("system changes to dark: choice dropped", {
    dark: true,
    picked: null,
  });
  await page.emulateMedia({ colorScheme: "light" });
  await step("system changes to light: page follows", {
    dark: false,
    picked: null,
  });
  assert.deepEqual(steps, []);
});

test("a theme picked in one tab is drawn in the others, and so is going back", async (t) => {
  const ctx = await site.context({ colorScheme: "light" });
  t.after(() => ctx.close());
  const here = await ctx.newPage();
  const there = await ctx.newPage();
  await open(here, site.url("/"));
  await open(there, site.url("/flows/"));
  const drawn = async (theme) => {
    await there.waitForFunction(
      (want) => (document.documentElement.dataset.theme ?? null) === want,
      theme,
      { timeout: 5000 },
    );
    const got = await look(there);
    assert.equal(got.dark, theme === "dark");
    assert.equal(got.bar, got.page);
    assert.equal(got.stored, theme);
  };
  await here.click("button.theme");
  await drawn("dark");
  await here.click("button.theme");
  await drawn(null);
  // and the other way about, so the button there starts from what is drawn
  await here.click("button.theme");
  await drawn("dark");
  await there.click("button.theme");
  await here.waitForFunction(() => !document.documentElement.dataset.theme);
});

// A page kept as it was left is sent no word of a change, and neither is one
// loaded ahead of the press until it is opened. A page is not told either of a
// change it made itself, which is how the choice is made behind its back here.
for (const [name, opened] of [
  [
    "brought back by Back",
    () =>
      dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
  ],
  [
    "loaded ahead of the press",
    () => document.dispatchEvent(new Event("prerenderingchange")),
  ],
])
  test(`a page ${name} is drawn in the theme picked since`, async (t) => {
    const ctx = await site.context({ colorScheme: "light" });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await open(page, site.url("/"));
    for (const theme of ["dark", null]) {
      await page.evaluate((theme) => {
        if (theme) localStorage.setItem("theme", theme);
        else localStorage.removeItem("theme");
      }, theme);
      await page.evaluate(opened);
      const got = await look(page);
      assert.equal(got.picked, theme);
      assert.equal(got.dark, theme === "dark");
      assert.equal(got.bar, got.page);
    }
  });

test("a page that hears late of a change to the system setting keeps a theme picked after it", async (t) => {
  const ctx = await site.context({ colorScheme: "light" });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await open(page, site.url("/"));
  await page.evaluate(() => localStorage.setItem("theme", "light"));
  await page.emulateMedia({ colorScheme: "dark" });
  await frames(page);
  const got = await look(page);
  assert.deepEqual(
    { dark: got.dark, picked: got.picked, stored: got.stored },
    { dark: false, picked: "light", stored: "light" },
  );
});

// The switch is used once, if at all, so it is at the foot of the page and not
// in the bar. There it has room to say what it is.
for (const [name, viewport, options] of [
  ["desktop", { width: 1280, height: 900 }, {}],
  ["phone", { width: 390, height: 844 }, { isMobile: true, hasTouch: true }],
]) {
  test(`${name}: the theme switch is in the footer, by name, and a full target`, async (t) => {
    const ctx = await site.context({ viewport, ...options });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await open(page, site.url("/flows/dpop/"));
    const got = await page.evaluate(() => {
      const all = [...document.querySelectorAll("button.theme")];
      const r = all[0]?.getBoundingClientRect();
      return {
        count: all.length,
        inFooter: Boolean(all[0]?.closest(".site-footer")),
        name: all[0]?.textContent.trim(),
        tall: r?.height >= 44,
        within: r?.left >= 0 && r?.right <= innerWidth,
      };
    });
    assert.deepEqual(got, {
      count: 1,
      inFooter: true,
      name: "Switch color theme",
      tall: true,
      within: true,
    });
  });
}
