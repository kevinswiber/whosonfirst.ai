import type { Flow } from "../types";

export const wimseWorkloadTokens: Flow = {
  slug: "wimse-workload-tokens",
  title: "Workload identity tokens with proof of possession",
  searchTitle: "WIMSE workload identity tokens with proof of possession",
  short: "Workload tokens (WIMSE)",
  group: "autonomous",
  human: "absent",
  maturity: "emerging",
  tagline:
    "A workload identity that is bound to a key and proven on every request, so it survives the gateways and proxies that agent traffic passes through.",
  summary: `Mutual TLS gives two workloads strong mutual authentication, until something in the middle terminates the connection. Agent traffic passes through a lot of middle: API gateways, MCP gateways, service-mesh waypoints, inspection proxies. Each one ends the TLS session, and the caller’s certificate goes no further. The usual fallback is a bearer JWT in a header, which anyone along the path can copy and replay.

The IETF WIMSE working group is standardizing a credential built for this. A **Workload Identity Token** (WIT) is a JWT that names the workload and carries its public key. It is never accepted on its own. Each request must also carry proof that the sender holds the matching private key: either a **Workload Proof Token** (WPT), a small signed JWT bound to this request, or an HTTP Message Signature over the request itself. A proxy can forward both, and a thief who copies them has at most a proof for one URL that expires within minutes.

The working group’s agent architecture document says plainly that agents are workloads, and builds on exactly this.`,
  fits: [
    "Agent-to-tool and agent-to-agent calls that pass through gateways or proxies.",
    "Environments where mutual TLS cannot reach end to end.",
    "Teams already using SPIFFE: the WIT-SVID is a SPIFFE profile of the same token.",
  ],
  watchOut: [
    "These are drafts. No WIMSE document has been published as an RFC yet, and implementations are experimental.",
    "The WIT must never be used or accepted as a bearer token. It has a header field of its own: `Authorization` carries the proof token, not the WIT. A receiver that skips the proof has reintroduced the problem.",
    "The private key lives in the agent process. Protect it accordingly and rotate the credential often.",
    "As with any workload identity, this identifies the software, not the user it is working for. Carry the user’s delegation separately, in a header field of its own: a request that presents a proof token cannot also present a bearer token.",
  ],
  lesson: "whose-authority",
  phases: [
    {
      title: "The agent creates a key and gets an identity token bound to it",
      from: 1,
    },
    {
      title: "The agent signs a proof for this one request and sends both",
      from: 4,
    },
    {
      title: "The gateway forwards the request, with token and proof untouched",
      from: 6,
    },
    {
      title: "The tool service verifies the token, then the proof",
      from: 7,
      key: 7,
    },
  ],
  parts: {
    issuer:
      "Recognizes the workload and returns a signed Workload Identity Token that names it and carries its public key. How it recognizes the workload is the platform’s business: the draft does not prescribe it.",
    agent:
      "Creates a key pair, keeps the private key, and gets a Workload Identity Token for the public key. For each request it signs a short-lived proof for the URL being called, and sends the token in its own header field and the proof in `Authorization`, under the `WPT` scheme. The private key lives in the agent process: protect it and rotate the credential often.",
    proxy:
      "Ends the TLS session from the agent and forwards the request on a new connection, with both headers untouched. It can verify them itself to apply policy.",
    tool: "Verifies the Workload Identity Token against the issuer’s keys, then verifies the proof with the public key inside the token, and checks that the proof matches the token, names this endpoint, and is fresh and, where it keeps track of `jti`, unseen. It does not accept the token on its own. A receiver that skips the proof is accepting a bearer token that anyone along the path can copy and replay.",
  },
  participants: [
    {
      id: "issuer",
      label: "Identity issuer",
      sub: "e.g. SPIRE",
      role: "authz",
    },
    { id: "agent", label: "Agent", sub: "Workload", role: "agent" },
    { id: "proxy", label: "Gateway", sub: "Terminates TLS", role: "infra" },
    { id: "tool", label: "Tool service", sub: "Workload", role: "resource" },
  ],
  steps: [
    {
      from: "agent",
      kind: "self",
      label: "Generate a key pair",
      title: "The workload creates a key",
      body: `The private key stays in the workload. Only the public key is sent to the issuer.`,
      gain: [["agent", "private key"]],
    },
    {
      from: "agent",
      to: "issuer",
      kind: "back",
      label: "Request credential",
      title: "The workload asks for its identity",
      body: `How the issuer recognizes the workload is the platform’s business: process attestation through the SPIFFE Workload API, a Kubernetes service account token, a cloud instance identity. The draft does not prescribe it.`,
    },
    {
      from: "issuer",
      to: "agent",
      kind: "resp",
      label: "WIT: subject + public key",
      title: "The issuer returns a Workload Identity Token",
      body: `A signed JWT of type \`wit+jwt\`. The subject is the workload’s identifier, a URI scoped to a trust domain. The \`cnf\` [claim](/glossary/#claim) holds the workload’s public key and names the algorithm its proofs must be signed with. There is no audience: the same WIT is shown to every peer, which is safe because it is worthless without the key.`,
      code: {
        lang: "json",
        text: `// header: { "alg": "ES256", "kid": "issuer-key-1", "typ": "wit+jwt" }
{
  "iss": "https://issuer.example.org",
  "sub": "spiffe://example.org/ns/agents/sa/research-agent",
  "exp": 1745512510,
  "jti": "x-_1CTL2cca3CSE4cwb_l",
  "cnf": {
    "jwk": { "kty": "OKP", "crv": "Ed25519", "alg": "Ed25519", "x": "1CXXvflN_LVVsIsYXsUvB03JmlGWeCHqQVuouCF92bg" }
  }
}`,
      },
      gain: [["agent", "WIT (bound to key)"]],
    },
    {
      from: "agent",
      kind: "self",
      label: "Sign a proof for this request",
      title: "The agent signs a Workload Proof Token",
      body: `A very short-lived JWT of type \`wpt+jwt\`, signed with the private key. \`aud\` is the URL being called, without any query, \`wth\` is a hash of the WIT, and \`jti\` lets the receiver refuse a second use, if it keeps track. The short expiry is what limits a copy either way. Two more [claims](/glossary/#claim) are mandatory when the request carries the tokens they cover: \`tth\` is a hash of a transaction token, and \`oth\` holds hashes of other tokens that carry the user’s identity or the request’s authorization context.`,
      code: {
        lang: "json",
        text: `// header: { "alg": "Ed25519", "typ": "wpt+jwt" }
{
  "aud": "https://tools.example.org/search",
  "exp": 1745510016,
  "jti": "__bwc4ESC3acc2LTC1-_x",
  "wth": "MeOILk2AJHh6czknhZ2c7TkiVpeFTC_cyYAonmT7mkI"
}`,
      },
    },
    {
      from: "agent",
      to: "proxy",
      kind: "back",
      label: "Request + WIT + WPT",
      title: "Both tokens travel as headers",
      body: `The WIT has its own header field. The WPT goes in \`Authorization\`, under a \`WPT\` scheme the draft defines. A request has only one \`Authorization\` header, so one that presents a WPT cannot also present a bearer token. A token that carries the user’s identity or the request’s authorization context travels in a header field of its own, as a transaction token does in \`Txn-Token\`, and the proof holds its hash.`,
      code: {
        lang: "http",
        text: `POST /search HTTP/1.1
Host: tools.example.org
Workload-Identity-Token: eyJhbGciOiJFUzI1NiIsImtpZCI6Imlzc3Vlci1rZXktMSIsInR5cCI6IndpdCtqd3QifQ…
Authorization: WPT eyJhbGciOiJFZDI1NTE5IiwidHlwIjoid3B0K2p3dCJ9…`,
      },
    },
    {
      from: "proxy",
      to: "tool",
      kind: "back",
      label: "Forwarded on a new connection",
      title: "The gateway forwards the request",
      body: `The TLS session from the agent ended at the gateway. A client certificate would be gone at this point. The headers pass through untouched, and the gateway itself can verify them to apply policy.`,
    },
    {
      from: "tool",
      kind: "self",
      label: "Verify WIT, then proof",
      title: "The tool verifies identity and possession",
      body: `It verifies the WIT against the issuer’s keys, then verifies the WPT’s signature with the public key inside the WIT, checks that \`wth\` matches, that \`aud\` is this endpoint, and that the proof has not expired and, where it keeps track of \`jti\`, has not been seen before. It knows its own address from its configuration, not from the \`Host\` header, which a gateway may have rewritten. Only then does it treat the caller as \`research-agent\`.`,
    },
    {
      from: "tool",
      to: "agent",
      kind: "resp",
      label: "Response",
      title: "The call proceeds",
      body: `Anything that copied the headers on the way, including the gateway’s logs, has a proof for one URL that expires within minutes, and that a receiver keeping track of \`jti\` refuses a second time.`,
    },
  ],
  standards: [
    "wimse-creds",
    "wimse-wpt",
    "wimse-id",
    "wimse-httpsig",
    "rfc9421",
    "wimse-mtls",
    "spiffe",
    "wimse-arch",
    "wimse-aims",
  ],
  basis: ["wimse-creds", "wimse-wpt"],
  // the note “Three ways to prove possession”: “the Workload Proof Token shown here”
  draws: {
    what: "the Workload Proof Token, one of three",
    where: "#three-ways-to-prove-possession",
  },
  roles: {
    "wimse-creds": "required", // the token: its claims in step 3, its header field in step 5, and how it is verified in step 7
    "wimse-wpt": "required", // the proof: its claims in step 4, the `WPT` scheme in step 5, and how it is verified in step 7
    "wimse-id": "required", // the subject in step 3 is a workload identifier, a URI scoped to a trust domain; the credentials draft cites it normatively
    "wimse-httpsig": "optional", // the other proof that survives a proxy; named in the summary and the notes, not drawn
    rfc9421: "optional", // what that proof is a profile of; no step signs a message this way
    "wimse-mtls": "optional", // the third proof, for when nothing sits in the path; named in the notes, not drawn
    spiffe: "optional", // one issuer and one identifier scheme: the WIT-SVID profile, SPIRE as the example issuer, the `spiffe` URI in step 3
    "wimse-arch": "background", // the architecture and terms the drafts follow; not named on this page
    "wimse-aims": "background", // named in the summary for its position that agents are workloads
  },
  related: [
    "spiffe-workload-identity",
    "dpop",
    "transaction-tokens",
    "workload-identity-federation",
  ],
  notes: [
    {
      title: "Three ways to prove possession",
      body: `The working group split its original protocol draft into separate documents. One defines the credentials. Three define how to prove possession: the **Workload Proof Token** shown here, **HTTP Message Signatures** (which can also sign the response), and **mutual TLS** with an X.509 workload certificate for cases where nothing sits in the path. The first two are for the application layer and survive proxies.`,
    },
    {
      title: "Availability",
      body: `SPIFFE has added the WIT-SVID as a third identity document type, at incubating stability, and SPIRE has experimental support behind a flag. Treat this as something to prototype with, not to depend on.`,
    },
  ],
};
