import type { APIRoute } from "astro";
import { history } from "../../data/history";
import { at, json, opening } from "../../lib/data-files";
import { eventAnchor, happenings } from "../../lib/history";

/** What happened to each standard, and when the site reported it. */
export const GET: APIRoute = ({ site }) =>
  json({
    ...opening(
      "What happened to each standard the tracker follows, and the day the site reported it, in the order the events were recorded. Each event is on the timeline. Where a standard stands now is in standards.json.",
    ),
    events: happenings(history).map(({ id, ...event }) => ({
      id,
      url: at(`/standards/timeline/#${eventAnchor(id)}`, site),
      ...event,
    })),
  });
