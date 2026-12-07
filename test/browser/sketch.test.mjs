// A flow told in short under its page's title, where it is the first thing a
// reader sees: its parts, one to a row, each with one message drawn between the
// diagram's parties and lettered. And each part drawn whole above its first
// step on a phone, where the diagram opens on demand. Every flow's drawings are
// held to its diagram as drawn: a row's message is a step of its part, of the
// diagram's kind, between the diagram's lifelines and in the diagram's words.
// The first screen is looked at again where it is shortest, on a laptop and on
// the narrowest phone, and the names over the drawings with it. The flow's
// rating is on that screen too, on the rule under the title, and is looked at
// wherever the drawings are.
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
      ? "under the title"
      : `at ${cast.closest(".flow-step").id}`;
    const box = cast.getBoundingClientRect();
    const all = [...cast.querySelectorAll("span")];
    const rects = all.map((s) => s.getBoundingClientRect());
    // The lifelines under the names, in the names' order. Those of the names a narrow row
    // drops to a second line are in a drawing of their own, so they are put in order across.
    const across = (a, b) =>
      a.getBoundingClientRect().left - b.getBoundingClientRect().left;
    const stubs = [...cast.querySelectorAll(".lives line")].sort(across);
    const lines = stubs.map((l) => l.getBoundingClientRect());
    if (stubs.length !== all.length) {
      said.push(
        `${where}, ${stubs.length} lifelines are drawn under ${all.length} names`,
      );
      continue;
    }
    // A lifeline is one line. The names draw it as the drawing under them draws it: in a
    // drawing as wide, at the same place across and with the same stroke. And it runs on into
    // what follows the names, a rule or that drawing, so that no gap shows where they meet.
    const next = cast.closest(".glance")
      ? cast.closest(".glance").querySelector(".key > svg")
      : cast.nextElementSibling;
    const below = next.getBoundingClientRect();
    const lives = [...next.querySelectorAll("line.life")].sort(across);
    for (const svg of cast.querySelectorAll(".lives")) {
      const b = svg.getBoundingClientRect();
      if (
        Math.abs(b.left - below.left) > 0.02 ||
        Math.abs(b.width - below.width) > 0.02
      )
        said.push(
          `${where}, the lifelines under the names are in a drawing ${b.width}px wide at ${b.left}, and the drawing under them is ${below.width}px wide at ${below.left}`,
        );
      if (b.bottom < box.bottom + 0.4)
        said.push(
          `${where}, the lifelines under the names stop short of what follows them`,
        );
    }
    // a name is the first thing in its box: a line the diagram has under it may follow
    const called = (s) => s.firstChild.data.trim();
    all.forEach((s, i) => {
      const name = called(s);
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
      // it starts behind the foot of its name, which is drawn over it
      if (lines[i].top > r.bottom - 0.5 || lines[i].top < r.top)
        said.push(`${where}, the lifeline under “${name}” does not meet it`);
      const one = lives[i]?.getBoundingClientRect();
      const mid = (b) => (b.left + b.right) / 2;
      if (!one || Math.abs(mid(lines[i]) - mid(one)) > 0.05)
        said.push(
          `${where}, the lifeline under “${name}” is not in line with the one drawn under it`,
        );
      else {
        const [a, b] = [stubs[i], lives[i]].map((l) => getComputedStyle(l));
        if (a.stroke !== b.stroke || a.strokeWidth !== b.strokeWidth)
          said.push(
            `${where}, the lifeline under “${name}” is drawn ${a.strokeWidth} wide in ${a.stroke}, and the one under it ${b.strokeWidth} in ${b.stroke}`,
          );
      }
      rects.forEach((o, j) => {
        const apart =
          r.right <= o.left + 0.5 ||
          o.right <= r.left + 0.5 ||
          r.bottom <= o.top + 0.5 ||
          o.bottom <= r.top + 0.5;
        if (j > i && !apart)
          said.push(`${where}, “${name}” overlaps “${called(all[j])}”`);
        // The boxes are of a size: those side by side on a line are equally tall.
        const beside = Math.abs(r.top - o.top) <= 1.5;
        if (j > i && beside && Math.abs(r.height - o.height) > 1.5)
          said.push(
            `${where}, “${name}” is not as tall as “${called(all[j])}” beside it`,
          );
      });
    });
  }
  return [...new Set(said)];
};

/**
 * What of the top of the page is below the first screen, of what a reader is to
 * see first: the parties and the first part with its message, which is enough
 * to see who takes part and that the page draws the flow. At a desk, what the
 * flow is for is there too, whole, beside the title. The rest of the parts may
 * run below, at a desk too: a figure held to one screen is squeezed to fit.
 */
const first = () => {
  const said = [];
  if (scrollY !== 0) said.push("the page has moved down from its top");
  const part = document.querySelector(".glance .ov-phases li");
  const over = Math.round(part.getBoundingClientRect().bottom - innerHeight);
  if (over > 0)
    said.push(`its first part ends ${over}px below the first screen`);
  if (matchMedia("(min-width: 60rem)").matches) {
    const fit = document.querySelector(".top > .side").getBoundingClientRect();
    const head = document
      .querySelector(".top > .page-head")
      .getBoundingClientRect();
    if (fit.left < head.right - 1 || fit.top > head.bottom)
      said.push("“Use it when” is not beside the title");
    if (fit.bottom > innerHeight)
      said.push(
        `“Use it when” ends ${Math.round(fit.bottom - innerHeight)}px below the first screen`,
      );
  }
  return said;
};

/**
 * What is wrong with the flow's rating where a reader first meets it: on the
 * rule under the title, at its right end, in the words the page's details have
 * further down. It has no room of its own on the page, so it is held clear of
 * the lines over it and of the drawing under it.
 */
const rated = () => {
  const said = [];
  const head = document.querySelector(".top > .page-head");
  const label = head.querySelector(".rated");
  if (!label?.checkVisibility()) return ["no rating under the title"];
  // the words a reader sees: “Flow maturity” before them is for a screen reader
  const words = [...label.querySelector("a").childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.data)
    .join("")
    .trim();
  const details = [...document.querySelectorAll(".doc-details dt")]
    .find((dt) => dt.textContent.trim() === "Flow maturity")
    ?.nextElementSibling.querySelector(".doc-value")
    .textContent.trim();
  if (words !== details)
    said.push(
      `the rating is “${words}” under the title and “${details}” in the details`,
    );
  const box = label.getBoundingClientRect();
  const of = head.getBoundingClientRect();
  const rule =
    of.bottom - parseFloat(getComputedStyle(head).borderBottomWidth) / 2;
  if (Math.abs((box.top + box.bottom) / 2 - rule) > 1.5)
    said.push("the rating is not on the rule under the title");
  if (Math.abs(of.right - box.right) > 1.5)
    said.push("the rating is not at the right end of the rule");
  if (box.left < of.left) said.push("the rating is longer than the rule");
  if (box.height > parseFloat(getComputedStyle(label).fontSize) * 1.5)
    said.push("the rating takes more than one line");
  if (box.bottom > innerHeight)
    said.push(
      `the rating ends ${Math.round(box.bottom - innerHeight)}px below the first screen`,
    );
  const range = document.createRange();
  for (const [name, el] of [
    ["title", head.querySelector("h1")],
    ["line under the title", head.querySelector(".lede")],
  ]) {
    range.selectNodeContents(el);
    if (
      [...range.getClientRects()].some(
        (line) =>
          line.bottom > box.top &&
          line.top < box.bottom &&
          line.right > box.left &&
          line.left < box.right,
      )
    )
      said.push(`the rating is on the ${name}`);
  }
  const glance = document.querySelector(".glance");
  if (glance && glance.getBoundingClientRect().top < box.bottom)
    said.push("the rating is on the drawing under it");
  return said;
};

/** What is wrong with the page's small drawings, held to its diagram. */
const drawings = () => {
  const said = [];
  const flow = document.querySelector("flow-diagram");
  const kind = (el) => [...el.classList].find((c) => c.startsWith("kind-"));
  // the diagram's own account: its parties in order, each step's kind, route and words, and its parts
  const parties = [
    ...new Set(
      [...flow.querySelectorAll("svg .actor")].map((g) => g.dataset.actor),
    ),
  ];
  const steps = [];
  const words = [];
  for (const g of flow.querySelectorAll("svg .step")) {
    steps[Number(g.dataset.step)] = `${kind(g)} ${g.dataset.actors}`;
    // a label too long for its arrow is drawn on two lines
    words[Number(g.dataset.step)] = [
      ...g.querySelectorAll(".arrow-label, .note-label"),
    ]
      .map((t) => t.textContent.trim())
      .join(" ");
  }
  const spans = [...flow.querySelectorAll("svg .phase")].map((g) => [
    Number(g.dataset.first),
    Number(g.dataset.last),
  ]);
  const bands = spans.map(([a, z]) => steps.slice(a, z + 1));
  const middle = (el) => {
    const r = el.getBoundingClientRect();
    return (r.left + r.right) / 2;
  };
  const near = (a, b) => Math.abs(a - b) <= 1;
  // where each party's lifeline is under the names: put in order across, since the names a
  // narrow row drops to a second line have their lifelines in a drawing of their own
  const under = (cast) =>
    Object.fromEntries(
      [...cast.querySelectorAll(".lives line")]
        .map(middle)
        .sort((a, b) => a - b)
        .map((x, k) => [parties[k], x]),
    );

  // One message as drawn: `m` holds its line, head and dot, or the mark of what a party does alone.
  const runs = (what, m, route, at) => {
    const [from, to] = route.split(" ");
    if (!to) {
      if (!near(middle(m.querySelector(".note")), at[from]))
        said.push(`${what} is not on ${from}’s lifeline`);
      return;
    }
    const arrow = m.querySelector(".arrow").getBoundingClientRect();
    const ends = [at[from], at[to]].sort((a, b) => a - b);
    if (!near(arrow.left, ends[0]) || !near(arrow.right, ends[1]))
      said.push(`${what} does not run from ${from} to ${to}`);
    if (!near(middle(m.querySelector(".dot")), at[from]))
      said.push(`${what} does not start at ${from}`);
    // the head stops a pixel short of the lifeline it points at
    const head = m.querySelector(".head").getBoundingClientRect();
    const tip = at[to] > at[from] ? head.right : head.left;
    if (Math.abs(tip - at[to]) > 2)
      said.push(`${what} does not point at ${to}`);
  };

  // A part drawn whole: the names in a row, and each of the part's messages under them.
  const held = (what, cast, lines, part) => {
    const at = under(cast);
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
      runs(`${what}, message ${k + 1}`, m, m.dataset.route, at);
    });
  };

  // The flow told in short: a row for each part of the diagram, in order.
  const glance = document.querySelector(".glance");
  const wide = matchMedia("(min-width: 60rem)").matches;
  const at = under(glance.querySelector(".cast"));
  if (Object.keys(at).length !== parties.length)
    said.push(
      `under the title ${Object.keys(at).length} parties are named of ${parties.length}`,
    );
  const parts = [...glance.querySelectorAll(".ov-phases li")];
  if (parts.length !== bands.length)
    said.push(
      `under the title there are ${parts.length} parts and in the diagram ${bands.length}`,
    );
  parts.forEach((li, k) => {
    const what = `part ${k + 1} under the title`;
    const [a, z] = spans[k] ?? [];
    const link = li.querySelector("a");
    if (link.getAttribute("href") !== `#step-${a + 1}`)
      said.push(`${what} does not lead to step ${a + 1}, where it starts`);

    // Its one message is a step of the part, as the diagram draws that step and in its words.
    const key = li.querySelector(".key");
    const n = Number(key.dataset.step) - 1;
    if (!(n >= a && n <= z)) {
      said.push(
        `${what} draws step ${n + 1}, and the part is steps ${a + 1} to ${z + 1}`,
      );
      return;
    }
    const drawn = `${kind(key)} ${key.dataset.route}`;
    if (drawn !== steps[n])
      said.push(
        `${what} draws step ${n + 1} as “${drawn}” and the diagram as “${steps[n]}”`,
      );
    const label = key.querySelector(".said");
    if (label.textContent.trim() !== words[n])
      said.push(
        `${what} letters step ${n + 1} “${label.textContent.trim()}” and the diagram “${words[n]}”`,
      );
    const lives = [...key.querySelectorAll(".life")].map(middle);
    if (!parties.every((id, j) => near(lives[j], at[id])))
      said.push(`${what} has a lifeline that is not under its name`);
    runs(`${what}, its message`, key, key.dataset.route, at);

    // Its words are read whole: inside the drawing, and clear of the line they are about.
    const box = key.getBoundingClientRect();
    const text = label.getBoundingClientRect();
    if (text.left < box.left - 1 || text.right > box.right + 1)
      said.push(
        `${what}, “${label.textContent.trim()}” runs out of the drawing`,
      );
    const mark = key.querySelector(".arrow, .note").getBoundingClientRect();
    const clear =
      text.bottom <= mark.top + 1 ||
      text.left >= mark.right - 1 ||
      text.right <= mark.left + 1;
    if (!clear)
      said.push(`${what}, “${label.textContent.trim()}” lies over its message`);

    // The part's name is beside its message where there is room, and above it where there is not.
    const name = link.getBoundingClientRect();
    const placed = wide
      ? name.right <= box.left + 1 &&
        name.top < box.bottom &&
        box.top < name.bottom
      : name.bottom <= box.top + 1;
    if (!placed)
      said.push(`${what} is not ${wide ? "beside" : "above"} its message`);
  });

  // Its heading says how much the rows stand for, since they do not draw every step.
  const heading = glance.querySelector("#in-short").textContent;
  const stands = `In short: ${flow.dataset.count} steps in ${bands.length} parts`;
  if (heading.replace(/\s+/g, " ").trim() !== stands)
    said.push(`it is headed “${heading.trim()}”, not “${stands}”`);

  // It comes before the diagram, and leads on to it.
  if (glance.getBoundingClientRect().bottom > flow.getBoundingClientRect().top)
    said.push("the flow told in short comes after the diagram");
  const more = glance.querySelector(".glance-more a");
  if (more.getAttribute("href") !== "#walkthrough")
    said.push(`“${more.textContent.trim()}” does not lead to the diagram`);
  // the lifelines that run on under the last row are the parties' own
  const tails = glance.querySelector(".tails");
  if (tails.checkVisibility()) {
    const on = [...tails.querySelectorAll("line")].map(middle);
    if (!parties.every((id, j) => near(on[j], at[id])))
      said.push("a lifeline under the last part is not under its name");
  }

  // Where the page says its diagram draws one arrangement of the flow, the
  // drawing is of that arrangement too. It says so, and leads to which.
  const which = document.querySelector("#arrangement");
  const note = glance.querySelector(".glance-one");
  const named = note?.matches(".glance-drawn") ? note : null;
  const one = named ? null : note?.querySelector("a");
  if (which && !one)
    said.push("the drawing does not say that it is of one arrangement");
  if (one && !which)
    said.push("the drawing says it is of one arrangement, and the page not");
  if (one && one.getAttribute("href") !== "#arrangement")
    said.push(`“${one.textContent.trim()}” does not lead to the arrangement`);
  // Where the page tells of other ways lower down and not above its diagram,
  // the drawing names the way drawn: in a few words on one line, inside the
  // figure, that lead to the passage.
  if (named) {
    const words = named.textContent.replace(/\s+/g, " ").trim();
    const link = named.querySelector("a");
    const to = document.getElementById(
      link?.getAttribute("href").slice(1) ?? "",
    );
    const box = named.getBoundingClientRect();
    const figure = glance.getBoundingClientRect();
    if (!/^Drawn: \S/.test(words) || `Drawn: ${link?.textContent}` !== words)
      said.push(`“${words}” does not name the way drawn as a link`);
    if (!to) said.push(`“${words}” leads to nothing on the page`);
    else if (
      !(glance.compareDocumentPosition(to) & Node.DOCUMENT_POSITION_FOLLOWING)
    )
      said.push(`“${words}” leads back up the page`);
    if (
      box.height >
      1.5 * Number.parseFloat(getComputedStyle(named).lineHeight)
    )
      said.push(`“${words}” takes more than one line`);
    if (box.left < figure.left - 1 || box.right > figure.right + 1)
      said.push(`“${words}” runs outside the figure`);
  }

  // Where the diagram is beside the steps, no part is drawn twice. Where it
  // opens on demand, each part is drawn whole above its first step.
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

/**
 * What is wrong with a part's row under the title as a link, if anything. The
 * whole row is the part's link, as a row of the diagram is its step's: a
 * pointer or a finger on its drawing, on the drawing's words or in a corner of
 * the row is on the link, as one on the part's name is.
 */
const rows = () => {
  const said = [];
  [...document.querySelectorAll(".glance .ov-phases li")].forEach((li, k) => {
    li.scrollIntoView({ block: "center", behavior: "instant" });
    const link = li.querySelector("a");
    const row = li.getBoundingClientRect();
    const key = li.querySelector(".key").getBoundingClientRect();
    const words = li.querySelector(".said").getBoundingClientRect();
    const middle = (b) => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
    for (const [where, [x, y]] of [
      ["its drawing", middle(key)],
      ["its message’s words", middle(words)],
      ["the first corner of its row", [row.left + 2, row.top + 2]],
      ["the last corner of its row", [row.right - 2, row.bottom - 2]],
    ])
      if (document.elementFromPoint(x, y)?.closest("a") !== link)
        said.push(
          `part ${k + 1} under the title: a pointer on ${where} is not on its link`,
        );
  });
  return said;
};

for (const vp of VIEWPORTS) {
  describe(`${vp.name}: a flow told in short`, () => {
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
            ...(await page.evaluate(first)),
            ...(await page.evaluate(rated)),
            ...(await page.evaluate(names)),
          ],
          [],
        );
      });
    }
    for (const path of FLOWS) {
      test(`${path}: the whole row of a part is its link`, async () => {
        await open(page, site.url(path));
        assert.deepEqual(await page.evaluate(rows), []);
      });
    }
  });
}

// The first screen where it is shortest: a laptop, as wide as a desk and less
// tall, and the narrowest phone the site is laid out for. The parties and the
// first part are on the first screen of both, and on the laptop what the flow
// is for. A name is never broken to fit: the names are staggered on two lines
// before one would be. A message's words are held inside its drawing at every
// width, so the drawings are looked at here too, where they are narrowest.
const SHORT = [
  { name: "a short laptop", width: 1366, height: 768 },
  { name: "the narrowest phone", width: 320, height: 640, phone: true },
];
for (const screen of SHORT) {
  const { width, height } = screen;
  describe(`${screen.name}, ${width} by ${height}: a flow told in short`, () => {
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
      test(`${path}: its first part on the first screen, each message lettered inside its drawing, with every name whole, apart and over its lifeline`, async () => {
        await open(page, site.url(path));
        const sideways = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.deepEqual(
          [
            ...(await page.evaluate(drawings)),
            ...(await page.evaluate(first)),
            ...(await page.evaluate(rated)),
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
