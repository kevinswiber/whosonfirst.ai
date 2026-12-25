import type { HistoryEvent } from "../../lib/history.ts";

/**
 * Events recorded in December 2026, in the order the site reported them.
 */

const history = (name: string) =>
  `https://datatracker.ietf.org/doc/${name}/history/`;
const archive = (name: string) => `https://www.ietf.org/archive/id/${name}.txt`;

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
  /* ───────────── The source review of 1 December 2026 ───────────── */
  {
    entry: "wimse-httpsig",
    kind: "version",
    date: "2026-11-20",
    recorded: "2026-12-01",
    summary: "draft-ietf-wimse-http-signature-09.",
    source: history("draft-ietf-wimse-http-signature"),
    version: {
      label: "-09",
      name: "draft-ietf-wimse-http-signature-09",
      url: archive("draft-ietf-wimse-http-signature-09"),
    },
    changes: [
      "A request may carry a nonce the server generated, taken from Accept-Signature, when it meets the uniqueness and entropy requirements.",
      "For CONNECT, @authority leaves out a default port, as RFC 9421 does.",
      "The introduction names HTTP in its first sentence and says why signatures at the application layer help across TLS hops.",
      "The example nonces are noted as illustrative and below the entropy floor.",
      "Cross-references for validating a workload identity token and for deployment architecture point at the right sections of the workload credentials draft.",
    ],
    changesSource: archive("draft-ietf-wimse-http-signature-09"),
  },
  {
    entry: "wimse-practices",
    kind: "version",
    date: "2026-11-23",
    recorded: "2026-12-01",
    summary: "draft-ietf-wimse-workload-identity-practices-09.",
    source: history("draft-ietf-wimse-workload-identity-practices"),
    version: {
      label: "-09",
      name: "draft-ietf-wimse-workload-identity-practices-09",
      url: archive("draft-ietf-wimse-workload-identity-practices-09"),
    },
    changes: [
      "Proof of possession may be attached by trusted infrastructure components.",
      "Inconsistencies between a sidecar and a proxy were clarified.",
    ],
    changesSource: archive("draft-ietf-wimse-workload-identity-practices-09"),
  },
  {
    entry: "actor-profile",
    kind: "discussion",
    date: "2026-11-19",
    recorded: "2026-12-01",
    summary:
      "At IETF 127, a poll on whether there is support to bring draft-mcguinness-oauth-actor-profile for adoption in the OAuth working group had 30 for, 1 against and 9 with no opinion. No call for adoption has been issued. The draft was revised to -02 on November 26.",
    standing:
      "Individual drafts. Neither is adopted. A poll at IETF 127 supported bringing draft-mcguinness-oauth-actor-profile for adoption in the OAuth working group, and no call for adoption has been issued. That draft is at -02, of November 26, 2026, and draft-mw-oauth-actor-chain at -03.",
    source: "https://datatracker.ietf.org/doc/polls-127-wimse-202611191400/",
  },
  {
    entry: "authzen-obligations",
    kind: "succession",
    date: "2026-11-19",
    recorded: "2026-12-01",
    summary:
      "The working group replaced the Profile for Obligations with two documents: Obligations Core, and a Standard Types Profile that defines the step-up, notification and session-termination obligations. The profile’s own address no longer answers.",
    standing:
      "Working group draft. Replaced on November 19, 2026 by two documents, Obligations Core and its Standard Types Profile, each Draft 1 and dated October 6, 2026.",
    source: "https://github.com/openid/authzen/commit/86c9281",
    version: {
      label: "1.0, Core Draft 1",
      url: "https://openid.github.io/authzen/authzen-obligations-core-1_0.html",
    },
    notable: true,
  },
  {
    entry: "agentgateway",
    kind: "version",
    date: "2026-12-01",
    recorded: "2026-12-01",
    summary: "The project published versions 1.8.0 and 1.8.1 on the same day.",
    corrected: {
      on: "2026-12-17",
      note: "November 30 was the commit date. GitHub records the release of 1.8.0 at 00:01 UTC on December 1.",
    },
    standing:
      "Version 1.8 in December 2026. A Linux Foundation project, which the Agentic AI Foundation lists among its projects.",
    source: "https://github.com/agentgateway/agentgateway/releases/tag/v1.8.0",
    version: {
      label: "1.8",
      url: "https://github.com/agentgateway/agentgateway/releases/tag/v1.8.0",
    },
  },
  {
    entry: "mcp-dpop",
    kind: "publication",
    date: "2026-12-01",
    recorded: "2026-12-01",
    summary:
      "MCP’s authorization extensions repository published the DPoP profile as an experimental extension, the stage it keeps for prototypes. SEP-1932 itself has not merged, and the profile is in no released revision of MCP.",
    standing:
      "An experimental extension in MCP’s authorization extensions repository since December 1, 2026, which may change or be withdrawn without notice. The proposal it comes from, SEP-1932, is still a draft, and the profile is in no released revision of MCP.",
    source:
      "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/experimental/dpop.mdx",
  },
  /* ───────────── IETF 127, from the minutes published after it ───────────── */
  // Read on 1 December 2026. Each is dated by the day of its session in San
  // Francisco. None changes where its document stands in the IETF's process.
  {
    entry: "web-bot-auth",
    kind: "discussion",
    date: "2026-11-17",
    recorded: "2026-12-01",
    summary:
      "At IETF 127 the working group took three open issues on its one adopted document. Its minutes record that the authors will replace uncoordinated use of the tag with a defined signature parameter or a required covered header, name a minimal set of signed components, and draft standard response headers for a signature that fails.",
    source: "https://datatracker.ietf.org/doc/minutes-127-webbotauth/",
  },
  {
    entry: "id-jag",
    kind: "discussion",
    date: "2026-11-18",
    recorded: "2026-12-01",
    summary:
      "Presented to the OAuth working group at IETF 127 with three open issues: provisioning an account just in time, key binding, and gateways. The recommendation for each was to take it up in a separate document, and interim meetings were asked for on gateways and key binding.",
    source: "https://datatracker.ietf.org/doc/minutes-127-oauth/",
  },
  {
    entry: "oauth-2-1",
    kind: "discussion",
    date: "2026-11-18",
    recorded: "2026-12-01",
    summary:
      "At IETF 127 the OAuth working group discussed how a deployment supports OAuth 2.0 and 2.1 at the same time, with a recommendation to leave it out of this document. Other issues were still open, and a chair suggested an interim meeting to close them.",
    source: "https://datatracker.ietf.org/doc/minutes-127-oauth/",
  },
  {
    entry: "wimse-arch",
    kind: "discussion",
    date: "2026-11-18",
    recorded: "2026-12-01",
    summary:
      "At IETF 127 its authors said they think it is ready for a working group last call. The minutes record the outcome: the chairs are to start one in the next few weeks.",
    source: "https://datatracker.ietf.org/doc/minutes-127-wimse-202611182200/",
  },
  {
    entry: "signature-key",
    kind: "discussion",
    date: "2026-11-20",
    recorded: "2026-12-01",
    summary:
      "Discussed in the HTTP working group at IETF 127, after its call for adoption on the list had failed. The minutes end on it: “Will sync w/ other groups and come back here if it seems useful”.",
    source: "https://datatracker.ietf.org/doc/minutes-127-httpbis/",
  },
  {
    entry: "actor-profile",
    kind: "call",
    date: "2026-12-03",
    recorded: "2026-12-03",
    summary:
      "The OAuth chairs asked the working group whether to adopt draft-mcguinness-oauth-actor-profile-02, with replies due December 17. The call covers Actor Profile only.",
    standing:
      "Both documents remain individual drafts. The OAuth chairs opened a call for adoption of draft-mcguinness-oauth-actor-profile-02 on December 3, 2026, with replies due December 17. The call does not cover draft-mw-oauth-actor-chain-03.",
    source:
      "https://mailarchive.ietf.org/arch/msg/oauth/p_KbUTNAYJU_6oSPv6gfKFOOr4A/",
  },
  /* ───────────── Added to the tracker on 4 December 2026 ───────────── */
  {
    entry: "client-attesters",
    kind: "baseline",
    date: "2026-12-04",
    recorded: "2026-12-04",
    status: "draft",
    standing:
      "Individual draft, first published in September 2026. Not adopted.",
    version: {
      label: "-01",
      name: "draft-mcguinness-oauth-client-attesters-01",
      url: "https://www.ietf.org/archive/id/draft-mcguinness-oauth-client-attesters-01.txt",
      date: "2026-11-02",
    },
  },
  {
    entry: "identity-chaining",
    kind: "publication",
    date: "2026-12-16",
    recorded: "2026-12-17",
    summary:
      "Published as RFC 10092, a Proposed Standard, from draft-ietf-oauth-identity-chaining-17.",
    standing: "Published as a Proposed Standard.",
    status: "rfc",
    source: history("draft-ietf-oauth-identity-chaining"),
    version: {
      label: "RFC 10092",
      url: "https://www.rfc-editor.org/rfc/rfc10092",
    },
  },
  /* ───────────── Confirmed findings from the 17 December source check ───────────── */
  {
    entry: "oauth-2-1",
    kind: "version",
    date: "2026-12-11",
    recorded: "2026-12-17",
    summary: "draft-ietf-oauth-v2-1-18.",
    source: history("draft-ietf-oauth-v2-1"),
    version: {
      label: "-18",
      name: "draft-ietf-oauth-v2-1-18",
      url: archive("draft-ietf-oauth-v2-1-18"),
    },
    changes: [
      "Access-token values use token68 syntax, and invalid_client is an authorization-endpoint error.",
      "Protocol URLs use HTTPS, with an exception for loopback redirect URIs.",
      "The token request’s code_verifier handling is clarified for PKCE downgrade protection.",
      "Authorization servers must determine whether to issue refresh tokens, matching RFC 9700.",
      "The token-request example and authorization-code diagram omit redirect_uri, as the draft’s protocol already requires.",
      "References include RFC 10027 for consent phishing and RFC 10070 in place of the JWT assertion update draft.",
    ],
    changesSource: archive("draft-ietf-oauth-v2-1-18"),
  },
  {
    entry: "status-list",
    kind: "version",
    date: "2026-12-15",
    recorded: "2026-12-17",
    summary: "draft-ietf-oauth-status-list-22.",
    source: history("draft-ietf-oauth-status-list"),
    version: {
      label: "-22",
      name: "draft-ietf-oauth-status-list-22",
      url: archive("draft-ietf-oauth-status-list-22"),
    },
    changes: [
      "The StatusListInfo CBOR structure may contain additional fields.",
    ],
    changesSource: archive("draft-ietf-oauth-status-list-22"),
  },
  {
    entry: "aauth-hardt",
    kind: "succession",
    date: "2026-12-06",
    recorded: "2026-12-17",
    summary:
      "draft-hardt-oauth-aauth-protocol-12 replaces the protocol text with a move notice to AAuth Protocol 1.0 at the OpenID Foundation. The last full IETF protocol is draft-hardt-oauth-aauth-protocol-11.",
    standing:
      "The IETF draft now only points to AAuth Protocol 1.0 in the OpenID Foundation’s AAuth working group. No further IETF revisions are planned.",
    source: archive("draft-hardt-oauth-aauth-protocol-12"),
    version: {
      label: "-12",
      name: "draft-hardt-oauth-aauth-protocol-12",
      url: archive("draft-hardt-oauth-aauth-protocol-12"),
    },
  },
  {
    entry: "signature-key",
    kind: "succession",
    date: "2026-12-06",
    recorded: "2026-12-17",
    summary:
      "draft-hardt-httpbis-signature-key-10 replaces the specification text with a move notice to OpenID Signature Keys 1.0. The last full IETF specification is draft-hardt-httpbis-signature-key-09.",
    standing:
      "The IETF draft now only points to OpenID Signature Keys 1.0 in the OpenID Foundation’s AAuth working group. No further IETF revisions are planned.",
    source: archive("draft-hardt-httpbis-signature-key-10"),
    version: {
      label: "-10",
      name: "draft-hardt-httpbis-signature-key-10",
      url: archive("draft-hardt-httpbis-signature-key-10"),
    },
  },
  {
    entry: "aauth-openid",
    kind: "baseline",
    date: "2026-12-17",
    recorded: "2026-12-17",
    status: "wg-draft",
    standing:
      "AAuth Protocol 1.0 Draft 00, published on December 6, 2026 by the OpenID Foundation’s AAuth working group. Continues the former individual IETF draft.",
    version: {
      label: "1.0 Draft 00",
      name: "AAuth Protocol 1.0 Draft 00",
      url: "https://openid.net/specs/aauth-protocol-1_0-00.html",
      date: "2026-12-06",
    },
  },
  {
    entry: "signature-keys-openid",
    kind: "publication",
    date: "2026-12-08",
    recorded: "2026-12-17",
    summary:
      "The OpenID Foundation published OpenID Signature Keys 1.0 Draft 00.",
    standing: "OpenID Signature Keys 1.0 Draft 00, December 8, 2026.",
    source: "https://openid.net/specs/openid-signature-keys-1_0-00.html",
    version: {
      label: "1.0 Draft 00",
      name: "OpenID Signature Keys 1.0 Draft 00",
      url: "https://openid.net/specs/openid-signature-keys-1_0-00.html",
    },
  },
  {
    entry: "signature-keys-openid",
    kind: "version",
    date: "2026-12-12",
    recorded: "2026-12-17",
    summary:
      "OpenID Signature Keys 1.0 Draft 01 adds the JWT claim registration for dwk.",
    standing: "OpenID Signature Keys 1.0 Draft 01, December 12, 2026.",
    source: "https://openid.net/specs/openid-signature-keys-1_0-01.html",
    version: {
      label: "1.0 Draft 01",
      name: "OpenID Signature Keys 1.0 Draft 01",
      url: "https://openid.net/specs/openid-signature-keys-1_0-01.html",
    },
    changes: [
      "The draft includes the registry entry for dwk, the name of the metadata document used to find the issuer’s signing keys.",
      "The reference to AAuth Protocol 1.0 now points to the published OpenID draft.",
    ],
    changesSource: "https://openid.net/specs/openid-signature-keys-1_0-01.html",
  },
  {
    entry: "signature-keys-openid",
    kind: "baseline",
    date: "2026-12-17",
    recorded: "2026-12-17",
    status: "wg-draft",
    standing:
      "OpenID Signature Keys 1.0 Draft 01, published on December 12, 2026 by the OpenID Foundation’s AAuth working group.",
    version: {
      label: "1.0 Draft 01",
      name: "OpenID Signature Keys 1.0 Draft 01",
      url: "https://openid.net/specs/openid-signature-keys-1_0-01.html",
      date: "2026-12-12",
    },
    corrected: {
      on: "2026-12-17",
      note: "The original baseline used the editors’ copy dated December 6. OpenID published Draft 00 dated December 8 and Draft 01 dated December 12.",
    },
  },
  {
    entry: "scim-agents",
    kind: "succession",
    date: "2026-12-07",
    recorded: "2026-12-17",
    summary: "draft-wzdk-scim-agent-resource-00 expired.",
    standing:
      "Individual draft, not adopted. draft-wzdk-scim-agent-resource-00 expired on December 7, 2026.",
    source: history("draft-wzdk-scim-agent-resource"),
  },
  {
    entry: "wimse-practices",
    kind: "process",
    date: "2026-12-03",
    recorded: "2026-12-17",
    summary: "Entered IESG Evaluation, after Waiting for AD Go-Ahead.",
    standing:
      "Informational. In IESG Evaluation since December 3, 2026, after its IETF Last Call. Not yet an RFC.",
    source: history("draft-ietf-wimse-workload-identity-practices"),
  },
  {
    entry: "spire",
    kind: "version",
    date: "2026-12-14",
    recorded: "2026-12-17",
    summary:
      "SPIRE 1.16.1 adds a Kubernetes ClusterTrustBundle publisher and periodic checks of workload references in the Broker API.",
    standing:
      "Version 1.16.1, December 2026. WIT-SVID support remains experimental and off by default.",
    source: "https://github.com/spiffe/spire/releases/tag/v1.16.1",
    version: {
      label: "v1.16.1",
      url: "https://github.com/spiffe/spire/releases/tag/v1.16.1",
    },
    changes: [
      "The k8s_clustertrustbundle plugin can publish the server’s X.509 trust anchors to a Kubernetes ClusterTrustBundle.",
      "The Broker API periodically rechecks the workload reference while an X.509-SVID subscription is open. It also honors the requested SPIFFE ID when fetching a JWT-SVID.",
      "The server verifies the signature on a certificate signing request before issuing or renewing an agent’s X.509-SVID.",
    ],
    changesSource: "https://github.com/spiffe/spire/releases/tag/v1.16.1",
  },
  {
    entry: "wag",
    kind: "call",
    date: "2026-11-30",
    recorded: "2026-12-17",
    summary:
      "The WIMSE chairs opened a call for adoption of the Workload Authorization Grant. They asked whether the draft was a suitable starting point for the working group.",
    standing:
      "Individual draft intended as Informational. The WIMSE chairs opened a call for adoption on November 30, 2026, with replies due December 21.",
    source:
      "https://mailarchive.ietf.org/arch/msg/wimse/BYeXPuOPvC_va_0l3Ihb412TtI4/",
  },
  {
    entry: "wag",
    kind: "process",
    date: "2026-12-04",
    recorded: "2026-12-17",
    summary:
      "MCP added an experimental Workload Identity Federation extension that uses the Workload Authorization Grant for a client acting as itself.",
    source: "https://github.com/modelcontextprotocol/ext-auth/pull/42",
  },
  {
    entry: "biscuit",
    kind: "process",
    date: "2026-12-08",
    recorded: "2026-12-17",
    summary:
      "The project clarified that revocation checks must cover the full list of identifiers, including both forms of each ECDSA block signature.",
    source: "https://github.com/eclipse-biscuit/biscuit/pull/204",
  },
  {
    entry: "biscuit",
    kind: "process",
    date: "2026-12-11",
    recorded: "2026-12-17",
    summary:
      "The stable specification and its Protocol Buffers schema added support for secp384r1 signatures.",
    standing:
      "The project marks the specification as stable. At revision b0f8521 the 3.x format supports Datalog 3.0 through 3.3. Library support for 3.3 varies. The project is incubating at the Eclipse Foundation and is seeking an audit of the design, cryptographic primitives and implementations.",
    source:
      "https://github.com/eclipse-biscuit/biscuit/commit/b0f852155eb6c3ddc9df4911423dd19dd84c755d",
  },
  {
    entry: "wimse-arch",
    kind: "call",
    date: "2026-12-14",
    recorded: "2026-12-17",
    summary:
      "The WIMSE chairs opened a working group last call on the architecture document, asking whether it was ready to advance.",
    standing:
      "The working group last call runs from December 14, 2026, through January 11, 2027. No WIMSE document is an RFC yet.",
    source:
      "https://mailarchive.ietf.org/arch/msg/wimse/l8v4X7wAu-2he0t0Dnw-ZSxTjwI/",
  },
  {
    entry: "coaz-mcp",
    kind: "version",
    date: "2026-12-16",
    recorded: "2026-12-17",
    summary:
      "The AuthZEN working group updated the COAZ binding to target the July 28, 2026 revision of MCP.",
    standing:
      "Working group draft. The date in the binding’s name identifies the MCP version it targets. The draft still carries a February 13 dateline.",
    source: "https://github.com/openid/authzen/pull/735",
    version: {
      label: "COAZ-MCP 2026-07-28",
      url: "https://github.com/openid/authzen/blob/c2cfdebe4f78397bf5d139200cc2916eecd5cc29/profiles/authzen-coaz-mcp-binding-1_0.md",
    },
    changes: [
      "The binding covers the client-to-server methods in MCP 2026-07-28. It treats server/discover as a pass-through operation.",
      "A server declares a tool’s mapping under net.openid.authzen/coaz-mcp in the tool’s _meta object in tools/list. The input schema describes the arguments.",
    ],
    changesSource: "https://github.com/openid/authzen/pull/734",
  },
  {
    entry: "actor-profile",
    kind: "adoption",
    date: "2026-12-18",
    recorded: "2026-12-19",
    summary:
      "The OAuth working group took up Actor Profile for Delegation as draft-ietf-oauth-actor-profile-00, replacing the individual draft. This does not cover Actor Chain.",
    standing:
      "Actor Profile is a working group draft, not an RFC. draft-mw-oauth-actor-chain-03 remains a separate individual draft.",
    status: "wg-draft",
    source:
      "https://datatracker.ietf.org/doc/draft-ietf-oauth-actor-profile/00/",
    version: {
      label: "-00",
      name: "draft-ietf-oauth-actor-profile-00",
      url: "https://datatracker.ietf.org/doc/draft-ietf-oauth-actor-profile/00/",
    },
  },
  {
    entry: "wimse-id",
    kind: "process",
    date: "2026-12-21",
    recorded: "2026-12-25",
    summary:
      "The WIMSE working group reached consensus on the workload identifier document, which now waits for its write-up. It is intended as a Proposed Standard.",
    standing:
      "A working group last call opened in August 2026; since December the draft has working group consensus and is waiting for its write-up. It is intended as a Proposed Standard.",
    source:
      "https://datatracker.ietf.org/doc/draft-ietf-wimse-identifier/history/",
  },
  {
    entry: "wag",
    kind: "adoption",
    date: "2026-12-22",
    recorded: "2026-12-25",
    summary:
      "The WIMSE working group adopted the Workload Authorization Grant. No version under a working group name has been published yet.",
    standing:
      "Adopted by the WIMSE working group on December 22, 2026. The current text is still the version published under its author’s name.",
    status: "wg-draft",
    source:
      "https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/history/",
  },
];
