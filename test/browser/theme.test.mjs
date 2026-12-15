// The color theme follows the system setting, live, and a theme picked with
// the footer button lasts only until the system setting next changes. The color
// a browser draws its own bar in is the page's background all the while.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { frames, open, useBrowser } from "../support/browser.mjs";

const site = useBrowser();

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
    const got = await page.evaluate(() => {
      const [r, g, b] = getComputedStyle(document.body)
        .backgroundColor.match(/[\d.]+/g)
        .map(Number);
      // a browser takes the first that applies
      const bar = [
        ...document.querySelectorAll('meta[name="theme-color"]'),
      ].find((m) => !m.media || matchMedia(m.media).matches);
      return {
        dark: r + g + b < 384,
        page: `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`,
        bar: bar?.content,
        picked: document.documentElement.dataset.theme ?? null,
        stored: localStorage.getItem("theme"),
      };
    });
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
