import type { HistoryEvent } from "../../lib/history.ts";

/**
 * Events recorded in January 2027, in the order the site reported them.
 */

const history = (name: string) =>
  `https://datatracker.ietf.org/doc/${name}/history/`;
const archive = (name: string) => `https://www.ietf.org/archive/id/${name}.txt`;

export const events: HistoryEvent[] = [
  /* ───────────── The source review of 2 January 2027 ───────────── */
  {
    entry: "status-list",
    kind: "publication",
    date: "2026-12-30",
    recorded: "2027-01-02",
    summary:
      "Published as RFC 10100, a Proposed Standard, from draft-ietf-oauth-status-list-22.",
    standing: "Published as a Proposed Standard.",
    status: "rfc",
    source: history("draft-ietf-oauth-status-list"),
    version: {
      label: "RFC 10100",
      url: "https://www.rfc-editor.org/rfc/rfc10100",
    },
  },
  {
    entry: "refresh-token-expiration",
    kind: "version",
    date: "2027-01-02",
    recorded: "2027-01-02",
    summary: "draft-ietf-oauth-refresh-token-expiration-04.",
    standing:
      "OAuth working group document, adopted in December 2025. Since -04 it is intended for the Standards Track, where it was Informational before.",
    source: history("draft-ietf-oauth-refresh-token-expiration"),
    version: {
      label: "-04",
      name: "draft-ietf-oauth-refresh-token-expiration-04",
      url: archive("draft-ietf-oauth-refresh-token-expiration-04"),
    },
    changes: [
      "The intended status is Standards Track. It was Informational.",
      "An approval’s lifetime may be shortened as well as extended. When it is shortened, the authorization server must make sure that no refresh token outlives it.",
      "A client should update the expiry it has stored whenever a token or introspection response gives a new value.",
      "Both fields are non-negative integers, and both are registered for token introspection. They must not be returned for a token that is not active.",
    ],
    changesSource: archive("draft-ietf-oauth-refresh-token-expiration-04"),
  },
  {
    entry: "oauth-2-1",
    kind: "process",
    date: "2026-12-31",
    recorded: "2027-01-02",
    summary:
      "The working group’s December 2026 milestone for submitting the draft to the IESG passed without a submission.",
    standing:
      "OAuth working group document, not yet submitted to the IESG. The working group’s milestone for submitting it was December 2026. Recent revisions removed the PKCE “plain” method and require authorization servers to send the `iss` response parameter.",
    source: "https://datatracker.ietf.org/wg/oauth/about/",
  },
  {
    entry: "spire",
    kind: "version",
    date: "2026-12-21",
    recorded: "2027-01-02",
    summary:
      "SPIRE 1.17.0 changes the default ECDSA key type from P-256 to P-384.",
    standing:
      "Version 1.17.0, December 2026. WIT-SVID support remains experimental and off by default.",
    source: "https://github.com/spiffe/spire/blob/v1.17.0/CHANGELOG.md",
    version: {
      label: "v1.17.0",
      url: "https://github.com/spiffe/spire/releases/tag/v1.17.0",
    },
    changes: [
      "The default ECDSA key type is P-384. A deployment that does not set a key type moves to it as its keys rotate, and its JWT-SVIDs are then signed with ES384. Setting `ec-p256` keeps the earlier behavior.",
      "A registration entry can set the lifetime of the WIT-SVIDs issued for it.",
      "On Linux kernels that support it, the agent tracks a workload’s connection by pidfd, so a reused process ID is not taken for the workload.",
      "The OIDC Discovery Provider can serve the trust bundle in the SPIFFE bundle format, for use as a federation endpoint.",
    ],
    changesSource: "https://github.com/spiffe/spire/blob/v1.17.0/CHANGELOG.md",
  },
  {
    entry: "agentgateway",
    kind: "version",
    date: "2026-12-30",
    recorded: "2027-01-02",
    summary:
      "The project published version 1.9.0, with six security advisories that it rates moderate. It recommends that everyone upgrade.",
    standing:
      "Version 1.9 in December 2026. A Linux Foundation project, which the Agentic AI Foundation lists among its projects.",
    source: "https://agentgateway.dev/blog/2026-12-30-agentgateway-v1.9.0.md",
    version: {
      label: "1.9",
      url: "https://github.com/agentgateway/agentgateway/releases/tag/v1.9.0",
    },
    changes: [
      "The gateway can use the Workload Authorization Grant draft, at -02, to call an API with a workload’s own identity.",
      "On Kubernetes, a policy can put OpenID Connect sign-in in front of an application.",
      "On Kubernetes, an MCP target that selects Services in another namespace needs a ReferenceGrant there by default. This is a breaking change.",
      "In standalone mode, the admin port no longer serves the UI by default. This is a breaking change.",
    ],
    changesSource:
      "https://agentgateway.dev/blog/2026-12-30-agentgateway-v1.9.0.md",
  },
  {
    entry: "k8s-pod-certificates",
    kind: "process",
    date: "2026-12-16",
    recorded: "2027-01-02",
    summary:
      "Kubernetes v1.38 added a built-in signer for pods, `kubernetes.io/service-serving`, in alpha and off by default. It issues server certificates for the DNS names of pods and Services, with no subject.",
    standing:
      "GA in v1.37 (August 2026) in `certificates.k8s.io/v1`. Since v1.38 Kubernetes has a built-in signer for server certificates only, in alpha and off by default. For any other certificate you install a signer.",
    source:
      "https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/",
  },
  /* ───────────── Added to the tracker on 2 January 2027 ───────────── */
  {
    entry: "as-dpop-required",
    kind: "baseline",
    date: "2027-01-02",
    recorded: "2027-01-02",
    status: "wg-draft",
    standing:
      "OAuth working group document since December 2026. It replaced an individual draft of November 2026.",
    version: {
      label: "-00",
      name: "draft-ietf-oauth-as-metadata-dpop-required-00",
      url: archive("draft-ietf-oauth-as-metadata-dpop-required-00"),
      date: "2026-12-18",
    },
  },
];
