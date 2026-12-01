import type { HistoryEvent } from "../../lib/history.ts";

/**
 * Events recorded in December 2026, in the order the site reported them.
 */

/** The OpenID Foundation's page for its AAuth Working Group, with the notice of its first meeting. */
const AAUTH_WG = "https://openid.net/wg/aauth/";

export const events: HistoryEvent[] = [
  {
    subject: "The AAuth working group",
    kind: "adoption",
    date: "2026-11-24",
    recorded: "2026-12-01",
    summary:
      "The OpenID Foundation announced an Agent Auth (AAuth) Working Group, with a charter approved by its Specifications Council. The AAuth Protocol draft and its companion drafts are to be put forward as initial contributions, and the group is to decide whether to adopt them.",
    source: "https://openid.net/announcing-the-agent-auth-aauth-working-group/",
    notable: true,
  },
  {
    entry: "aauth-hardt",
    kind: "discussion",
    date: "2026-11-30",
    recorded: "2026-12-01",
    summary:
      "The OpenID Foundation’s AAuth Working Group held its first meeting. Its notice of decisions for that meeting included adopting this draft as a Work Group Draft. No minutes of the meeting had been published on December 1, 2026.",
    standing:
      "Individual draft at the IETF. The OpenID Foundation launched an AAuth Working Group in November 2026, which was to decide at its first meeting, on November 30, whether to adopt this draft as a Work Group Draft. The outcome has not been published.",
    source: AAUTH_WG,
  },
  {
    entry: "signature-key",
    kind: "discussion",
    date: "2026-11-30",
    recorded: "2026-12-01",
    summary:
      "The OpenID Foundation’s AAuth Working Group held its first meeting. Its notice of decisions for that meeting included adopting this draft as a Work Group Draft, unless the IETF HTTP working group adopts it first. No minutes of the meeting had been published on December 1, 2026.",
    standing:
      "Individual draft. A call for adoption in the HTTP working group ended in September 2026 with no consensus to adopt it at this time. The OpenID Foundation’s AAuth Working Group was to decide at its first meeting, on November 30, 2026, whether to adopt it. The outcome has not been published.",
    source: AAUTH_WG,
  },
];
