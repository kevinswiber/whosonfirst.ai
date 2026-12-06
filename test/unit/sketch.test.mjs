// Which message of a part is drawn where a flow is told in short, in
// src/lib/sketch.ts, against parts the site's flows may not have: one with no
// request, one with nothing sent at all, and one whose data names a step that
// is not its own.
//
// Node strips the types from sketch.ts as it loads it; the module imports types only.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { sketch } from "../../src/lib/sketch.ts";

const participants = [
  { id: "agent", label: "Agent", role: "agent" },
  { id: "as", label: "Authorization server", role: "authz" },
  { id: "api", label: "API", role: "resource" },
];
const step = (from, to, kind, label) => ({
  from,
  to,
  kind,
  label,
  title: label,
  body: "",
});
/** A flow of these steps, in parts that start where `phases` say. */
const flow = (steps, phases) => ({
  slug: "made-up",
  participants,
  steps,
  phases,
});
const drawn = (f) =>
  sketch(f).parts.map((p) => `${p.key.n} ${p.key.route}: ${p.key.label}`);

const steps = [
  step("agent", "as", "back", "Token request"),
  step("as", "agent", "resp", "Access token"),
  step("agent", "api", "back", "API call"),
  step("api", undefined, "self", "Check the token"),
  step("api", "agent", "resp", "200 OK"),
];

test("a part is drawn by its last request, not the answer or the check after it", () => {
  assert.deepEqual(
    drawn(
      flow(steps, [
        { title: "Get a token", from: 1 },
        { title: "Call the API", from: 3 },
      ]),
    ),
    ["1 agent as: Token request", "3 agent api: API call"],
  );
});

test("the last request is the one drawn where a part has several", () => {
  assert.deepEqual(
    drawn(
      flow(steps, [
        { title: "Everything", from: 1 },
        { title: "The answer", from: 5 },
      ]),
    )[0],
    "3 agent api: API call",
  );
});

test("a part with no request is drawn by its last message, and one with no message by its last step", () => {
  assert.deepEqual(
    drawn(
      flow(steps, [
        { title: "Ask", from: 1 },
        { title: "Be answered", from: 2 },
        { title: "Call", from: 3 },
        { title: "Check", from: 4 },
        { title: "Answer", from: 5 },
      ]),
    ),
    [
      "1 agent as: Token request",
      "2 as agent: Access token",
      "3 agent api: API call",
      "4 api: Check the token",
      "5 api agent: 200 OK",
    ],
  );
});

test("a part's data names another of its steps, a check or an answer too", () => {
  const told = sketch(
    flow(steps, [
      { title: "Get a token", from: 1, key: 2 },
      { title: "Call the API, which checks the token", from: 3, key: 4 },
    ]),
  );
  assert.deepEqual(
    told.parts.map((p) => [p.key.n, p.key.kind, p.key.local, p.key.label]),
    [
      [2, "resp", false, "Access token"],
      [4, "self", true, "Check the token"],
    ],
  );
  // what a party does alone starts and ends on its own lifeline
  assert.equal(told.parts[1].key.x1, told.parts[1].key.x2);
});

test("a step of another part is refused", () => {
  for (const key of [1, 2, 6]) {
    assert.throws(
      () =>
        sketch(
          flow(steps, [
            { title: "Get a token", from: 1 },
            { title: "Call the API", from: 3, key },
          ]),
        ),
      /part "Call the API" has no step \d to draw/,
      `step ${key} was drawn for a part of steps 3 to 5`,
    );
  }
});

test("a message runs between its parties' lifelines, which are spread evenly", () => {
  const { cast, parts } = sketch(
    flow(steps, [
      { title: "Get a token", from: 1 },
      { title: "Call the API", from: 3 },
    ]),
  );
  assert.deepEqual(
    cast.map((p) => Math.round(p.x)),
    [17, 50, 83],
  );
  const [token, call] = parts.map((p) => p.key);
  assert.deepEqual([token.x1, token.x2], [cast[0].x, cast[1].x]);
  assert.deepEqual([call.x1, call.x2], [cast[0].x, cast[2].x]);
  // a part's every step is still there, for the drawing above its steps on a phone
  assert.deepEqual(
    parts.map((p) => p.rows.map((r) => r.n)),
    [
      [1, 2],
      [3, 4, 5],
    ],
  );
});
