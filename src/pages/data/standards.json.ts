import type { APIRoute } from "astro";
import { standards } from "../../data/standards";
import { at, json, opening } from "../../lib/data-files";

/** Each standard the tracker follows, and where it stands now. */
export const GET: APIRoute = ({ site }) =>
  json({
    ...opening(
      "Each standard the tracker follows: what it defines, why it matters for agents, its status, and the line that says where it stands now. How it got there is in history.json.",
    ),
    standards: standards.map((s) => ({
      id: s.id,
      url: at(`/standards/${s.id}/`, site),
      name: s.name,
      ref: s.ref,
      body: s.body,
      status: s.status,
      ...(s.level ? { level: s.level } : {}),
      ...(s.detail ? { detail: s.detail } : {}),
      topics: s.topics,
      summary: s.summary,
      agents: s.agents,
      document: s.url,
      ...(s.related
        ? {
            related: s.related.map((r) =>
              "entry" in r
                ? {
                    entry: r.entry,
                    url: at(`/standards/${r.entry}/`, site),
                    kind: r.kind,
                    ...(r.note ? { note: r.note } : {}),
                  }
                : {
                    name: r.name,
                    url: r.url,
                    kind: r.kind,
                    ...(r.note ? { note: r.note } : {}),
                  },
            ),
          }
        : {}),
    })),
  });
