/**
 * A flow drawn small: where each party's lifeline is and where each step's
 * message runs, part by part. It is the geometry of the sequence diagram with
 * the lettering left out, for the drawing that opens each part of the steps on
 * a phone. Under a flow's title one message of each part is drawn, lettered:
 * which one is said here too.
 *
 * Positions across are percentages of the figure's width, so it takes whatever
 * width it is given. Positions down are in pixels.
 */
import type { Flow, Role, StepKind } from "../data/types";

/** A flow, or anything with a flow's cast, steps and parts: a lesson draws a shortened one. */
export type Drawn = Pick<Flow, "slug" | "participants" | "steps"> &
  Pick<Partial<Flow>, "phases">;

export interface SketchRow {
  /** The step's number, counting from 1. */
  n: number;
  y: number;
  /** Where the message starts and ends, as percentages across. Equal for a local action. */
  x1: number;
  x2: number;
  local: boolean;
  kind: StepKind;
  /** The sender's role, for its color. */
  role: Role;
  /** The ids of the parties it runs between, sender first. */
  route: string;
}

export interface SketchPart {
  /** The part's number, counting from 1. */
  n: number;
  title: string;
  first: number;
  last: number;
  rows: SketchRow[];
  height: number;
  /** The one message drawn for the part where the flow is told in short, and its lettering. */
  key: SketchRow & { label: string };
}

// the room above a part's first message and under its last: enough to clear a self-step's pill
const PAD = 10;

export function sketch(flow: Drawn) {
  const P = flow.participants;
  const across = (id: string) => {
    const i = P.findIndex((p) => p.id === id);
    if (i < 0) throw new Error(`[${flow.slug}] unknown participant "${id}"`);
    return Number((((i + 0.5) / P.length) * 100).toFixed(3));
  };
  const role = (id: string) => P[P.findIndex((p) => p.id === id)].role;
  // A long flow is drawn a little tighter, so that the figure stays beside its title.
  const pitch = flow.steps.length > 14 ? 13 : 16;
  const phases = flow.phases ?? [];
  const parts: SketchPart[] = phases.map((phase, k) => {
    const first = phase.from;
    const last = (phases[k + 1]?.from ?? flow.steps.length + 1) - 1;
    const rows = flow.steps.slice(first - 1, last).map((s, j) => {
      const local = !s.to || s.to === s.from;
      return {
        n: first + j,
        y: PAD + j * pitch,
        x1: across(s.from),
        x2: local ? across(s.from) : across(s.to as string),
        local,
        kind: s.kind,
        role: role(s.from),
        route: local ? s.from : `${s.from} ${s.to}`,
      };
    });
    // The message to remember from a part is the one its data names. Where it names none, it
    // is the part's last request from one party to another: what the part was for, more often
    // than the answer that follows it. A part with no request has its last message, and a part
    // with no message its last step.
    const between = rows.filter((r) => !r.local);
    const chosen = phase.key
      ? rows[phase.key - first]
      : (between.filter((r) => r.kind !== "resp").at(-1) ??
        between.at(-1) ??
        rows.at(-1));
    if (!chosen)
      throw new Error(
        `[${flow.slug}] part "${phase.title}" has no step ${phase.key ?? ""} to draw`,
      );
    return {
      n: k + 1,
      title: phase.title,
      first,
      last,
      rows,
      height: PAD * 2 + (rows.length - 1) * pitch,
      key: { ...chosen, label: flow.steps[chosen.n - 1].label },
    };
  });
  return {
    cast: P.map((p) => ({ ...p, x: across(p.id) })),
    parts,
  };
}
