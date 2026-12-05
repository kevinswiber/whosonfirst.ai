// A flow drawn small: beside its page's title, where it is the first thing a
// reader sees, and above each part's first step on a phone, where the diagram
// opens on demand. Every flow's drawings are held to its diagram as drawn: the
// same messages, of the same kinds, in the same order, between the same
// lifelines. The first screen is looked at again where it is shortest, on a
// laptop and on the narrowest phone, and the names over the drawings with it.
import { strict as assert } from "node:assert";
import { after, before, describe, test } from "node:test";
import { device, open, useBrowser, VIEWPORTS } from "../support/browser.mjs";
import { FLOWS } from "../support/site.mjs";

const site = useBrowser();

/** What is wrong with the names over the page's small drawings, if anything. */
const names = () => {
  const said = [];
  for (const cast of document.querySelectorAll(".cast")) {
    if (!cast.checkVisibility()) continue;
    const where = cast.closest(".glance")
      ? "beside the title"
      : `at ${cast.closest(".flow-step").id}`;
    const box = cast.getBoundingClientRect();
    const all = [...cast.querySelectorAll("span")];
    const rects = all.map((s) => s.getBoundingClientRect());
    const lines = [...cast.querySelectorAll("i")].map((i) =>
      i.getBoundingClientRect(),
    );
    all.forEach((s, i) => {
      const name = s.textContent.trim();
      const r = rects[i];
      const text = s.firstChild;
      // a word drawn in more than one piece has been broken
      for (const word of text.data.matchAll(/[^\s-]+-?/g)) {
        const range = document.createRange();
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        if (range.getClientRects().length > 1)
          said.push(`${where}, “${word[0]}” is broken in “${name}”`);
      }
      if (r.left < box.left - 0.5 || r.right > box.right + 0.5)
        said.push(`${where}, “${name}” runs out of the drawing`);
      if (lines[i].left < r.left || lines[i].right > r.right)
        said.push(`${where}, “${name}” is not over its lifeline`);
      if (Math.abs(lines[i].top - r.bottom) > 1.5)
        said.push(`${where}, the lifeline under “${name}” does not meet it`);
      rects.forEach((o, j) => {
        const apart =
          r.right <= o.left + 0.5 ||
          o.right <= r.left + 0.5 ||
          r.bottom <= o.top + 0.5 ||
          o.bottom <= r.top + 0.5;
        if (j > i && !apart)
          said.push(
            `${where}, “${name}” overlaps “${all[j].textContent.trim()}”`,
          );
      });
    });
  }
  return [...new Set(said)];
};

/**
 * What of the drawing beside the title is below the first screen. It is what a
 * reader sees first: all of it at a desk, and on a phone the parties and the
 * first part's messages at least.
 */
const first = (whole) => {
  const glance = document.querySelector(".glance");
  const seen = whole ? glance : glance.querySelector(".lines");
  const over = Math.round(seen.getBoundingClientRect().bottom - innerHeight);
  return scrollY !== 0 || over > 0
    ? [
        `${whole ? "the drawing beside the title" : "its first part"} ends ${over}px below the first screen`,
      ]
    : [];
};

/** What is wrong with the page's small drawings, held to its diagram. */
const drawings = () => {
  const said = [];
  const flow = document.querySelector("flow-diagram");
  const kind = (el) => [...el.classList].find((c) => c.startsWith("kind-"));
  // the diagram's own account: its parties in order, each step's kind and route, and its parts
  const parties = [
    ...new Set(
      [...flow.querySelectorAll("svg .actor")].map((g) => g.dataset.actor),
    ),
  ];
  const steps = [];
  for (const g of flow.querySelectorAll("svg .step"))
    steps[Number(g.dataset.step)] = `${kind(g)} ${g.dataset.actors}`;
  const bands = [...flow.querySelectorAll("svg .phase")].map((g) =>
    steps.slice(Number(g.dataset.first), Number(g.dataset.last) + 1),
  );
  const middle = (el) => {
    const r = el.getBoundingClientRect();
    return (r.left + r.right) / 2;
  };
  const near = (a, b) => Math.abs(a - b) <= 1;

  // One drawing of one part: the names in a row, and the part's messages under them.
  const held = (what, cast, lines, part) => {
    const at = Object.fromEntries(
      [...cast.querySelectorAll("i")].map((i, k) => [parties[k], middle(i)]),
    );
    if (Object.keys(at).length !== parties.length)
      said.push(
        `${what} names ${Object.keys(at).length} parties of ${parties.length}`,
      );
    const lives = [...lines.querySelectorAll(".life")].map(middle);
    if (!parties.every((id, k) => near(lives[k], at[id])))
      said.push(`${what} has a lifeline that is not under its name`);
    const msgs = [...lines.querySelectorAll(".msg")];
    const drawn = msgs.map((m) => `${kind(m)} ${m.dataset.route}`);
    if (drawn.join("; ") !== (bands[part] ?? []).join("; "))
      said.push(
        `${what} draws “${drawn.join("; ")}” and the diagram “${(bands[part] ?? []).join("; ")}”`,
      );
    msgs.forEach((m, k) => {
      const [from, to] = m.dataset.route.split(" ");
      if (!to) {
        if (!near(middle(m.querySelector(".note")), at[from]))
          said.push(`${what}, message ${k + 1} is not on ${from}’s lifeline`);
        return;
      }
      const arrow = m.querySelector(".arrow").getBoundingClientRect();
      const ends = [at[from], at[to]].sort((a, b) => a - b);
      if (!near(arrow.left, ends[0]) || !near(arrow.right, ends[1]))
        said.push(
          `${what}, message ${k + 1} does not run from ${from} to ${to}`,
        );
      if (!near(middle(m.querySelector(".dot")), at[from]))
        said.push(`${what}, message ${k + 1} does not start at ${from}`);
      // the head stops a pixel short of the lifeline it points at
      const head = m.querySelector(".head").getBoundingClientRect();
      const tip = at[to] > at[from] ? head.right : head.left;
      if (Math.abs(tip - at[to]) > 2)
        said.push(`${what}, message ${k + 1} does not point at ${to}`);
    });
  };

  const glance = document.querySelector(".glance");
  const parts = [...glance.querySelectorAll(".ov-phases li")];
  if (parts.length !== bands.length)
    said.push(
      `beside the title there are ${parts.length} parts and in the diagram ${bands.length}`,
    );
  parts.forEach((li, k) => {
    held(
      `part ${k + 1} beside the title`,
      glance.querySelector(".cast"),
      li.querySelector(".lines"),
      k,
    );
  });

  // It comes before the diagram, and leads on to it.
  if (glance.getBoundingClientRect().bottom > flow.getBoundingClientRect().top)
    said.push("the drawing beside the title comes after the diagram");
  const more = glance.querySelector(".glance-more a");
  if (
    more.getAttribute("href") !== "#walkthrough" ||
    !more.textContent.includes(`All ${flow.dataset.count} steps`)
  )
    said.push(`it leads on with “${more.textContent.trim()}”`);

  // Where the page says its diagram draws one arrangement of the flow, the
  // drawing is of that arrangement too. It says so, and leads to which.
  const which = document.querySelector("#arrangement");
  const one = glance.querySelector(".glance-one a");
  if (which && !one)
    said.push("the drawing does not say that it is of one arrangement");
  if (one && !which)
    said.push("the drawing says it is of one arrangement, and the page not");
  if (one && one.getAttribute("href") !== "#arrangement")
    said.push(`“${one.textContent.trim()}” does not lead to the arrangement`);

  // Where the diagram is beside the steps, no part is drawn twice. Where it
  // opens on demand, each part is drawn above its first step.
  const above = [...flow.querySelectorAll(".step-sketch")].filter((s) =>
    s.checkVisibility(),
  );
  const closed = !flow.querySelector(".flow-stage").open;
  if (above.length !== (closed ? bands.length : 0))
    said.push(
      `${above.length} parts are drawn above their steps, with the diagram ${closed ? "closed" : "open"}`,
    );
  above.forEach((sketch, k) => {
    held(
      `part ${k + 1} above its steps`,
      sketch.querySelector(".cast"),
      sketch.querySelector(".lines"),
      k,
    );
    const first = sketch.closest(".flow-step").dataset.step;
    const starts = flow.querySelectorAll("svg .phase")[k]?.dataset.first;
    if (first !== starts)
      said.push(`part ${k + 1} is drawn above step ${Number(first) + 1}`);
  });
  return said;
};

for (const vp of VIEWPORTS) {
  describe(`${vp.name}: a flow drawn small`, () => {
    let page;
    before(async () => {
      const ctx = await site.context(device(vp, { reducedMotion: "reduce" }));
      page = await ctx.newPage();
    });
    after(() => page.context().close());
    for (const path of FLOWS) {
      test(`${path} is drawn as its diagram draws it, on the first screen`, async () => {
        await open(page, site.url(path));
        assert.deepEqual(
          [
            ...(await page.evaluate(drawings)),
            ...(await page.evaluate(first, vp.name === "desktop")),
            ...(await page.evaluate(names)),
          ],
          [],
        );
      });
    }
  });
}

// The first screen where it is shortest: a laptop, as wide as a desk and less
// tall, and the narrowest phone the site is laid out for. The whole drawing
// is on the first screen of the one, and its first part on that of the other.
// A name is never broken to fit: the names are staggered on two lines before
// one would be.
const SHORT = [
  { name: "a short laptop", width: 1366, height: 768, whole: true },
  { name: "the narrowest phone", width: 320, height: 640, phone: true },
];
for (const screen of SHORT) {
  const { width, height } = screen;
  describe(`${screen.name}, ${width} by ${height}: a flow drawn small`, () => {
    let page;
    before(async () => {
      const ctx = await site.context({
        viewport: { width, height },
        isMobile: Boolean(screen.phone),
        hasTouch: Boolean(screen.phone),
        reducedMotion: "reduce",
      });
      page = await ctx.newPage();
    });
    after(() => page.context().close());
    for (const path of FLOWS) {
      test(`${path}: ${screen.whole ? "all of it" : "its first part"} on the first screen, with every name whole, apart and over its lifeline`, async () => {
        await open(page, site.url(path));
        const sideways = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.deepEqual(
          [
            ...(await page.evaluate(first, Boolean(screen.whole))),
            ...(await page.evaluate(names)),
            ...(sideways > 0
              ? [`the page scrolls sideways by ${sideways}px`]
              : []),
          ],
          [],
        );
      });
    }
  });
}
