// A flow page on paper: every step in order, each with its text, no control,
// light ink whatever the reader's theme, and a diagram that fits on one sheet.
// The flow drawn small under the title is on the first sheet, whole.
// A drawing is not split between pages, and a browser cuts off what does not
// fit. Printed from a desktop, the page has been stepping through; printed from
// a phone, it reads as a narrative with the diagram closed.
import { strict as assert } from "node:assert";
import { after, before, describe, test } from "node:test";
import { device, open, useBrowser, VIEWPORTS } from "../support/browser.mjs";
import { FLOWS } from "../support/site.mjs";

const SHEET = { width: 718, height: 979 }; // px at 96 to the inch
// what a Letter page has inside margins of 0.6 inches: less than A4 does
const SHORTEST = 941;
const look = () => {
  // a closed disclosure keeps its content laid out, only not drawn
  const shown = (e) => e.checkVisibility({ visibilityProperty: true });
  const flow = document.querySelector("flow-diagram");
  const count = Number(flow.dataset.count);
  const steps = [...flow.querySelectorAll(".flow-step")];
  const tops = steps.map((li) => li.getBoundingClientRect().top);
  const sheet = flow.querySelector(".flow-sheet").getBoundingClientRect();
  const ink = (sel) =>
    new Set(
      [...flow.querySelectorAll(sel)].map(
        (e) => `${getComputedStyle(e).fill} ${getComputedStyle(e).fontWeight}`,
      ),
    ).size;
  const rgb = (c) =>
    c
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map(Number);
  const sum = (c) => rgb(c).reduce((a, b) => a + b, 0);
  return {
    count,
    steps: steps.length,
    shown: steps.filter(shown).length,
    ordered: tops.every((t, i) => i === 0 || t > tops[i - 1]),
    untitled: steps.filter(
      (li) =>
        !shown(li.querySelector("h3")) ||
        !li.querySelector("h3").textContent.trim(),
    ).length,
    buttons: [...document.querySelectorAll("button")]
      .filter(shown)
      .map((b) => b.textContent.trim() || b.className),
    paper: sum(getComputedStyle(document.body).backgroundColor),
    text: sum(getComputedStyle(document.body).color),
    diagram: shown(flow.querySelector(".flow-lines")),
    arrows: flow.querySelectorAll("svg .step").length,
    labelInks: ink("svg .step :is(.arrow-label, .note-label)"),
    sheet: { width: sheet.width, height: sheet.height },
    // the flow drawn small under the title: where it ends down the page, and
    // what may be cut from what when a sheet ends inside it
    small: (() => {
      const glance = document.querySelector(".glance");
      const whole = (e) => getComputedStyle(e).breakInside === "avoid";
      const parts = [...glance.querySelectorAll(".ov-phases li")];
      return {
        ends: glance.getBoundingClientRect().bottom + scrollY,
        named: shown(glance.querySelector(".cast")),
        kept: whole(glance) && parts.every(whole),
        headed: parts.every(
          (li) =>
            getComputedStyle(li.querySelector("a")).breakAfter === "avoid",
        ),
      };
    })(),
  };
};

const site = useBrowser();

// The desktop and the phone each have a context of its own, and nothing here
// waits on a clock, so the two run side by side.
describe("every flow on paper", { concurrency: true }, () => {
  for (const vp of VIEWPORTS) {
    describe(`print from ${vp.name}`, { concurrency: 1 }, () => {
      let page;
      before(async () => {
        const ctx = await site.context(
          device(vp, { colorScheme: "dark", reducedMotion: "reduce" }),
        );
        page = await ctx.newPage();
      });
      after(() => page.context().close());

      for (const path of FLOWS) {
        test(`${path}: every step in order with its text, no controls, light, the diagram on one sheet`, async () => {
          await page.emulateMedia({ media: "screen", colorScheme: "dark" });
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await open(page, site.url(path));
          // a reader on the second step, in the dark theme picked by hand
          if (!vp.isMobile) await page.click('flow-diagram [data-act="next"]');
          await page.evaluate(() => {
            document.documentElement.dataset.theme = "dark";
          });
          await page.emulateMedia({ media: "print", colorScheme: "dark" });
          // first as the page stands when the reader prints it, then at the width
          // a Letter or A4 page leaves inside its default margins
          const problems = [];
          for (const size of [null, SHEET]) {
            if (size) await page.setViewportSize(size);
            const seen = await page.evaluate(look);
            problems.push(
              ...[
                seen.steps !== seen.count &&
                  `${seen.steps} steps listed of ${seen.count}`,
                seen.shown !== seen.count &&
                  `${seen.shown} of ${seen.count} steps printed`,
                !seen.ordered && "steps out of order",
                seen.untitled && `${seen.untitled} steps without a heading`,
                seen.buttons.length &&
                  `buttons printed: ${seen.buttons.join(", ")}`,
                (seen.paper < 700 || seen.text > 300) &&
                  "prints in the dark theme",
                !seen.diagram && "diagram left out",
                seen.arrows !== seen.count &&
                  `${seen.arrows} steps drawn of ${seen.count}`,
                seen.labelInks !== 1 &&
                  "one step in the diagram is drawn apart from the rest",
                seen.sheet.width > SHEET.width &&
                  `diagram ${Math.round(seen.sheet.width)}px wide`,
                seen.sheet.height > SHEET.height &&
                  `diagram ${Math.round(seen.sheet.height)}px tall`,
                // A sheet that ended inside the small drawing would print the
                // rest of it with no names over its lifelines.
                !seen.small.named && "the small drawing has no names over it",
                !seen.small.kept &&
                  "the small drawing, or a part of it, may be cut in two",
                !seen.small.headed &&
                  "a part of the small drawing may be cut from its name",
                size &&
                  seen.small.ends > SHORTEST &&
                  `the small drawing ends ${Math.round(seen.small.ends - SHORTEST)}px below the first sheet`,
              ].filter(Boolean),
            );
          }
          assert.deepEqual([...new Set(problems)], []);
        });
      }
    });
  }
});

// A comparison of two flows, on paper. Nothing scrolls on a sheet, so every
// point has to be inside it with both flows' sides: a table wider than the
// sheet would print its first flow and cut off the second.
describe("a comparison on paper", { concurrency: 1 }, () => {
  const PAIR = "/compare/dpop-vs-oauth-mtls/";
  const facts = () => {
    const shown = (e) => e.checkVisibility({ visibilityProperty: true });
    const section = document.querySelector("#points").closest("section");
    const edge = document.documentElement.clientWidth;
    return {
      // the table is in the page whether or not it is the layout drawn
      labels: section.querySelectorAll("table.compare tbody th").length,
      values: [...section.querySelectorAll("tbody td, dd")].filter(shown)
        .length,
      cut: [...section.querySelectorAll("*")]
        .filter(shown)
        .filter(
          (e) =>
            e.scrollWidth > e.clientWidth + 1 ||
            e.getBoundingClientRect().right > edge + 1,
        )
        .map((e) => `${e.tagName.toLowerCase()}.${e.className}`),
      buttons: [...document.querySelectorAll("button")]
        .filter(shown)
        .map((b) => b.textContent.trim() || b.className),
    };
  };
  for (const vp of VIEWPORTS) {
    test(`printed from ${vp.name}: every point with both flows' sides, none cut off at the sheet's edge, no controls`, async () => {
      const ctx = await site.context(
        device(vp, { colorScheme: "dark", reducedMotion: "reduce" }),
      );
      const page = await ctx.newPage();
      await open(page, site.url(PAIR));
      await page.emulateMedia({ media: "print", colorScheme: "dark" });
      const problems = [];
      // as the page stands when the reader prints it, then at the width of a sheet
      for (const size of [null, SHEET]) {
        if (size) await page.setViewportSize(size);
        const seen = await page.evaluate(facts);
        problems.push(
          ...[
            seen.labels === 0 && "no points in the page",
            seen.values !== seen.labels * 2 &&
              `${seen.values} sides printed, for ${seen.labels} points of two flows`,
            seen.cut.length && `cut off: ${seen.cut.join(", ")}`,
            seen.buttons.length &&
              `buttons printed: ${seen.buttons.join(", ")}`,
          ].filter(Boolean),
        );
      }
      await ctx.close();
      assert.deepEqual([...new Set(problems)], []);
    });
  }
});
