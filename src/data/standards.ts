import { currentOf, statusLine } from "../lib/history.ts";
import { history } from "./history/index.ts";
import type { Standard, StandardEntry } from "./types";

/**
 * The standards tracker.
 *
 * An entry here says what a standard is. Where it stands is in the log in
 * data/history/: its status, its current revision and date, and the sentence
 * on where it is in its body's process. `standards`, at the end of this file,
 * puts the two together. An entry's `detail` holds only a note that lasts.
 *
 * Status and revision details were checked in December 2026 (see data/site.ts).
 * IETF revision numbers, dates and process states ("in last call", "with the
 * RFC Editor") were read from the IETF datatracker and the RFC Editor, and
 * other revisions from specification repositories. A state worded as
 * "reported" comes from a secondary source.
 */

const rfc = (n: number) => `https://www.rfc-editor.org/rfc/rfc${n}`;
const draft = (name: string) => `https://datatracker.ietf.org/doc/${name}/`;

const entries: StandardEntry[] = [
  /* ───────────── Core OAuth ───────────── */
  {
    id: "oauth-2-1",
    name: "OAuth 2.1",
    ref: "draft-ietf-oauth-v2-1",
    body: "IETF",
    topics: ["core"],
    summary:
      "Consolidates OAuth 2.0, bearer tokens, PKCE and the security best current practice into one framework. No implicit grant, no password grant, PKCE everywhere, exact redirect matching.",
    agents:
      "The baseline MCP profiles. Worth knowing that the normative base of most agent authorization is still, formally, a draft.",
    url: draft("draft-ietf-oauth-v2-1"),
  },
  {
    id: "rfc6749",
    name: "OAuth 2.0 Authorization Framework",
    ref: "RFC 6749",
    body: "IETF",
    detail: "Still the current standard until OAuth 2.1 is published.",
    related: [
      { entry: "rfc8252", kind: "updated-by" },
      {
        name: "RFC 8996, Deprecating TLS 1.0 and TLS 1.1",
        url: rfc(8996),
        kind: "updated-by",
      },
      { entry: "rfc9700", kind: "updated-by" },
    ],
    topics: ["core"],
    summary:
      "Defines the roles (client, authorization server, resource server) and the core grants: authorization code, client credentials, refresh.",
    agents:
      "The foundation under MCP authorization and nearly every agent delegation scheme.",
    url: rfc(6749),
  },
  {
    id: "rfc6750",
    name: "Bearer Token Usage",
    ref: "RFC 6750",
    body: "IETF",
    related: [
      {
        name: "RFC 8996, Deprecating TLS 1.0 and TLS 1.1",
        url: rfc(8996),
        kind: "updated-by",
      },
      { entry: "rfc9700", kind: "updated-by" },
    ],
    topics: ["core"],
    summary:
      "The `Authorization: Bearer` header and the `WWW-Authenticate` error vocabulary, including `insufficient_scope`.",
    agents:
      "The default way agents present tokens, and the thing proof-of-possession schemes are trying to replace.",
    url: rfc(6750),
  },
  {
    id: "rfc7636",
    name: "PKCE",
    ref: "RFC 7636",
    body: "IETF",
    topics: ["core"],
    summary:
      "Proof Key for Code Exchange. Binds an authorization code to the client instance that requested it.",
    agents:
      "Mandatory for MCP clients, which must also refuse to proceed if a server does not advertise support.",
    url: rfc(7636),
  },
  {
    id: "rfc8252",
    name: "OAuth for Native Apps",
    ref: "RFC 8252",
    body: "IETF",
    detail: "BCP 212.",
    topics: ["core"],
    summary:
      "How desktop and mobile apps should run OAuth: the system browser and loopback or app-claimed redirect URIs.",
    agents:
      "Governs desktop agents, IDE extensions and CLIs, which are native public clients.",
    url: rfc(8252),
  },
  {
    id: "rfc10017",
    name: "OAuth for Browser-Based Applications",
    ref: "RFC 10017",
    body: "IETF",
    detail: "BCP 212.",
    topics: ["core"],
    summary:
      "Threats and architecture patterns for apps that run in a browser: backend-for-frontend, token-mediating backend, and browser-only.",
    agents:
      "Applies to agents and copilots embedded in web pages. New in 2026.",
    url: rfc(10017),
  },
  {
    id: "first-party-apps",
    name: "OAuth for First-Party Applications",
    ref: "draft-ietf-oauth-first-party-apps",
    body: "IETF",
    topics: ["core"],
    summary:
      "An Authorization Challenge Endpoint, so that an app can sign a user in without a browser. The app collects what the user enters, such as a username, a one-time code or a passkey response, and posts it to the authorization server until it gets an authorization code. The server can send the user to a browser at any step.",
    agents:
      "Only for first-party apps: native apps run by the same organization as the authorization server, which users recognize as that organization’s, and which the server must verify as such. It is not a way for an agent to collect a person’s credentials for someone else’s service. The draft says other uses “may lead to unintended security and privacy problems,” and that a profile for other clients must say how it avoids them.",
    url: draft("draft-ietf-oauth-first-party-apps"),
  },
  {
    id: "rfc9700",
    name: "OAuth 2.0 Security Best Current Practice",
    ref: "RFC 9700",
    body: "IETF",
    detail: "BCP 240. An update draft is in progress.",
    topics: ["core", "guidance"],
    summary:
      "The consolidated list of OAuth attacks and required defenses. Deprecates the implicit and password grants.",
    agents: "The minimum bar for any agent acting as an OAuth client.",
    url: rfc(9700),
  },
  {
    id: "rfc8707",
    name: "Resource Indicators",
    ref: "RFC 8707",
    body: "IETF",
    topics: ["core", "delegation"],
    summary:
      "The `resource` request parameter, which tells the authorization server which API a token is for so it can restrict the audience.",
    agents:
      "Required by MCP. An agent talks to many servers; this is how a client asks for a token good at one server only. What stops replay is the authorization server honoring it and each API checking the audience.",
    url: rfc(8707),
  },
  {
    id: "rfc9207",
    name: "Authorization Server Issuer Identification",
    ref: "RFC 9207",
    body: "IETF",
    topics: ["core"],
    summary:
      "Adds an `iss` parameter to the authorization response so a client can tell which server answered.",
    agents:
      "The defense against mix-up attacks for clients that use many authorization servers. Clients must validate it under MCP 2026-07-28.",
    url: rfc(9207),
  },
  {
    id: "rfc7519",
    name: "JSON Web Token (JWT)",
    ref: "RFC 7519",
    body: "IETF",
    related: [
      {
        name: "RFC 7797, JSON Web Signature (JWS) Unencoded Payload Option",
        url: rfc(7797),
        kind: "updated-by",
      },
      {
        name: "RFC 8725, JSON Web Token Best Current Practices",
        url: rfc(8725),
        kind: "updated-by",
      },
      {
        name: "JSON Web Token Best Current Practices, the update to RFC 8725",
        url: draft("draft-ietf-oauth-rfc8725bis"),
        kind: "updated-by",
        note: "Approved, and in the RFC Editor queue as draft-ietf-oauth-rfc8725bis-10 since August 2026, with no RFC number yet. It updates RFC 7519 and obsoletes RFC 8725.",
      },
    ],
    topics: ["core"],
    summary:
      "A compact way to carry claims between two parties, signed or encrypted, with seven registered claims: `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` and `jti`. A recipient not named in `aud` must reject the token, and no one may accept it at or after `exp`.",
    agents:
      "The format under most tokens on this site: JWT access tokens, ID tokens, Kubernetes service account tokens and workload identity tokens.",
    url: rfc(7519),
  },
  {
    id: "rfc7515",
    name: "JSON Web Signature (JWS)",
    ref: "RFC 7515",
    body: "IETF",
    detail: "Proposed Standard.",
    topics: ["core"],
    summary:
      "A signature or message authentication code over any content, with a header that names the algorithm and the key. It has a compact form, used by JWTs, and a JSON form with `protected`, `header` and `signature` members.",
    agents:
      "The signature on a JWT, and the format an A2A Agent Card’s signatures take.",
    url: rfc(7515),
  },
  {
    id: "rfc8785",
    name: "JSON Canonicalization Scheme (JCS)",
    ref: "RFC 8785",
    body: "RFC Editor",
    // The RFC's first page reads "Independent Submission" and "Category: Informational".
    detail:
      "Informational, published as an independent submission: an RFC, but not a product of an IETF working group.",
    topics: ["core"],
    summary:
      "One byte-for-byte representation of a JSON value: properties sorted, numbers and strings serialized as ECMAScript does, no insignificant whitespace. Two parties that canonicalize the same data sign and verify the same bytes.",
    agents:
      "An A2A Agent Card is canonicalized this way before it is signed and before its signature is verified.",
    url: rfc(8785),
  },
  {
    id: "rfc9068",
    name: "JWT Profile for Access Tokens",
    ref: "RFC 9068",
    body: "IETF",
    topics: ["core"],
    summary:
      "A standard set of claims for JWT-formatted access tokens (`at+jwt`).",
    agents: "The usual carrier for `act` and other agent-related claims.",
    url: rfc(9068),
  },
  {
    id: "rfc7662",
    name: "Token Introspection",
    ref: "RFC 7662",
    body: "IETF",
    topics: ["core"],
    summary:
      "An endpoint where a resource server asks the authorization server whether a token is active and what it stands for. Only `active` is required in the answer; `sub`, `client_id` and `scope` are optional.",
    agents:
      "How an API that cannot read a token, or wants its current state, learns who and what the token is for.",
    url: rfc(7662),
  },
  {
    id: "rfc7009",
    name: "Token Revocation",
    ref: "RFC 7009",
    body: "IETF",
    topics: ["core"],
    summary:
      "An endpoint where a client asks the authorization server to revoke a token. Servers must support revoking refresh tokens and should support revoking access tokens.",
    agents:
      "Revocation happens at the authorization server. An API that validates self-contained tokens on its own needs something more to learn of it; the RFC names short token lifetimes and communication between the two servers as options.",
    url: rfc(7009),
  },
  {
    id: "refresh-token-expiration",
    name: "Refresh Token and Authorization Expiration",
    ref: "draft-ietf-oauth-refresh-token-expiration",
    body: "IETF",
    topics: ["core"],
    summary:
      "Two fields in the token response: `refresh_token_timeout`, how long the client may hold a refresh token without using it, and `authorization_expires_in`, when the user’s approval for those scopes ends. A refresh token must not outlive the approval behind it.",
    agents:
      "Tells an agent that runs unattended on a refresh token when it will stop working, so it can ask the person to approve again while they are there. The draft names clients that run in the background as the ones an expiry interrupts. A response without the fields promises nothing: the client must still expect the token to be revoked at any time.",
    url: draft("draft-ietf-oauth-refresh-token-expiration"),
  },
  {
    id: "rfc9126",
    name: "Pushed Authorization Requests",
    ref: "RFC 9126",
    body: "IETF",
    related: [{ entry: "rfc10070", kind: "updated-by" }],
    topics: ["core"],
    otherNames: ["PAR"],
    summary:
      "The client sends its authorization request directly to the server first and gets back a reference to use in the browser.",
    agents:
      "Keeps detailed, transaction-specific requests out of URLs and safe from tampering.",
    url: rfc(9126),
  },
  {
    id: "rfc9101",
    name: "JWT-Secured Authorization Request",
    ref: "RFC 9101",
    body: "IETF",
    topics: ["core"],
    otherNames: ["JAR"],
    summary:
      "Authorization request parameters packaged as a signed, optionally encrypted JWT.",
    agents:
      "Integrity for rich authorization requests an agent makes on a user’s behalf.",
    url: rfc(9101),
  },
  {
    id: "rfc9635",
    name: "GNAP",
    ref: "RFC 9635",
    body: "IETF",
    related: [
      {
        entry: "rfc9767",
        kind: "companion",
      },
    ],
    topics: ["core", "delegation"],
    summary:
      "Grant Negotiation and Authorization Protocol: a ground-up redesign with key-bound clients, negotiated interaction and continuation.",
    agents:
      "An agent can prove it holds its own key, ask for access and continue the same grant after a person acts.",
    url: rfc(9635),
  },
  {
    id: "rfc9767",
    name: "GNAP Resource Server Connections",
    ref: "RFC 9767",
    body: "IETF",
    topics: ["core", "delegation"],
    summary:
      "How resource servers connect to a GNAP authorization server for token introspection and other services.",
    agents:
      "An API can ask whether an agent’s access token is active for that API and obtain the public key to verify its proof.",
    url: rfc(9767),
  },

  /* ───────────── Discovery and client identity ───────────── */
  {
    id: "rfc9728",
    name: "Protected Resource Metadata",
    ref: "RFC 9728",
    body: "IETF",
    topics: ["discovery"],
    otherNames: ["PRM"],
    summary:
      "A well-known document where a resource server names the authorization servers that protect it, plus a `resource_metadata` pointer in `WWW-Authenticate`.",
    agents:
      "How an agent that has only a server URL finds out where to get a token. MCP servers must implement it.",
    url: rfc(9728),
  },
  {
    id: "rfc8414",
    name: "Authorization Server Metadata",
    ref: "RFC 8414",
    body: "IETF",
    topics: ["discovery"],
    summary:
      "A well-known document listing an authorization server’s endpoints and capabilities.",
    agents:
      "Zero-configuration discovery. MCP clients must support this and OpenID Connect discovery.",
    url: rfc(8414),
  },
  {
    id: "oidc-core",
    name: "OpenID Connect Core",
    ref: "OpenID Connect Core 1.0",
    body: "OpenID Foundation",
    // The published page titles itself "Final: OpenID Connect Core 1.0 incorporating errata set 2".
    topics: ["core"],
    summary:
      "Sign-in on top of OAuth 2.0: the ID token, a signed JWT that tells a client who the user is and how they were authenticated.",
    agents:
      "The workplace sign-in an agent starts from. In Cross-App Access, the ID token it yields is what the agent exchanges at the identity provider for a grant.",
    url: "https://openid.net/specs/openid-connect-core-1_0.html",
  },
  {
    id: "oidc-discovery",
    name: "OpenID Connect Discovery",
    ref: "OpenID Connect Discovery 1.0",
    body: "OpenID Foundation",
    // The published page titles itself "Final: OpenID Connect Discovery 1.0 incorporating errata set 2".
    topics: ["discovery"],
    summary:
      "The `/.well-known/openid-configuration` document and its JWKS pointer.",
    agents:
      "An MCP authorization server publishes this or RFC 8414 metadata, and an MCP client must support both. It is also the format Kubernetes clusters and CI systems use to publish workload-identity signing keys.",
    url: "https://openid.net/specs/openid-connect-discovery-1_0.html",
  },
  {
    id: "cimd",
    name: "Client ID Metadata Documents",
    ref: "draft-ietf-oauth-client-id-metadata-document",
    body: "IETF",
    topics: ["registration", "discovery"],
    summary:
      "The `client_id` is an HTTPS URL. The authorization server fetches client metadata from it, so no prior registration is needed.",
    agents:
      "The preferred way for an MCP client to identify itself to a server it has never met.",
    url: draft("draft-ietf-oauth-client-id-metadata-document"),
  },
  {
    id: "rfc7591",
    name: "Dynamic Client Registration",
    ref: "RFC 7591",
    body: "IETF",
    detail:
      "Deprecated within MCP as of 2026-07-28. It may be removed in the first MCP revision released on or after July 28, 2027.",
    related: [
      {
        name: "MCP deprecated features",
        url: "https://modelcontextprotocol.io/specification/2026-07-28/deprecated",
        kind: "source",
        note: "The earliest removal of Dynamic Client Registration.",
      },
    ],
    topics: ["registration"],
    otherNames: ["DCR"],
    summary:
      "A client posts its metadata to a registration endpoint and receives a client ID.",
    agents:
      "The original answer for MCP. It left authorization servers with unbounded anonymous registrations, which is why MCP moved away from it.",
    url: rfc(7591),
  },
  {
    id: "attestation-client-auth",
    name: "Attestation-Based Client Authentication",
    ref: "draft-ietf-oauth-attestation-based-client-auth",
    body: "IETF",
    related: [
      {
        entry: "rfc9449",
        kind: "builds-on",
        note: "A DPoP proof can serve as its proof of possession. Tokens are then bound to the key the attestation names.",
      },
      {
        name: "OAuth 2.0 Client Instance Identifiers",
        url: draft("draft-mcguinness-oauth-client-instance-id"),
        kind: "companion",
        note: "An individual draft, revised in November 2026. It gives an instance an identifier that stays the same when its key changes.",
      },
      {
        name: "OAuth 2.0 AI Agent Instance Profile",
        url: draft("draft-mcguinness-oauth-ai-agent-instance"),
        kind: "companion",
        note: "An individual draft of July 2026, with claims about an agent instance for a client attestation to carry. It builds on a draft that Client Instance Identifiers replaced in September 2026.",
      },
    ],
    topics: ["registration", "proof-of-possession"],
    summary:
      "A client’s backend signs an attestation, a statement that vouches for one instance of the client and its key. The instance presents it, with proof that it holds the key, to authenticate.",
    agents:
      "A way to vouch for one installed copy of an agent, not only for the software it is a copy of. The draft does not say how the backend checks that copy.",
    url: draft("draft-ietf-oauth-attestation-based-client-auth"),
  },
  {
    id: "client-attesters",
    name: "Client Attester Endorsement",
    ref: "draft-mcguinness-oauth-client-attesters",
    body: "IETF",
    related: [
      {
        entry: "cimd",
        kind: "builds-on",
        note: "The parameter can be published in a client’s metadata document.",
      },
    ],
    topics: ["registration"],
    summary:
      "A client metadata parameter, `client_attesters`, in which a client names who may sign attestations for it and where their keys are. The authorization server still decides whom to trust.",
    agents:
      "Attestation-based client authentication does not say how a server learns who may vouch for a client. With this, a client the server has never met, such as an MCP client, can say so itself.",
    url: draft("draft-mcguinness-oauth-client-attesters"),
  },
  {
    id: "spiffe-client-auth",
    name: "SPIFFE Client Authentication",
    ref: "draft-ietf-oauth-spiffe-client-auth",
    body: "IETF",
    topics: ["registration", "workload"],
    summary:
      "A workload authenticates to an authorization server with its SPIFFE credential in place of a client secret.",
    agents:
      "Secretless OAuth client authentication for agents that already have a workload identity.",
    url: draft("draft-ietf-oauth-spiffe-client-auth"),
  },
  {
    id: "rfc7523",
    name: "JWT Client Authentication and Grants",
    ref: "RFC 7523",
    body: "IETF",
    related: [{ entry: "rfc10070", kind: "updated-by" }],
    topics: ["core", "registration", "delegation"],
    summary:
      "Two uses of a signed JWT at the token endpoint: authenticating a client (`private_key_jwt`) and as an authorization grant (`jwt-bearer`).",
    agents:
      "Secretless client authentication, and the second leg of ID-JAG and identity chaining.",
    url: rfc(7523),
  },
  {
    id: "rfc10070",
    name: "Updates to JWT Client Authentication",
    ref: "RFC 10070",
    body: "IETF",
    detail: "Updates RFCs 7521, 7522, 7523 and 9126.",
    topics: ["core", "registration"],
    summary:
      "Fixes an audience-confusion weakness in client assertions: the audience must be the authorization server’s issuer identifier.",
    agents:
      "Any agent using `private_key_jwt` or JWT bearer grants should follow it. Published in November 2026.",
    url: rfc(10070),
  },

  /* ───────────── Delegation ───────────── */
  {
    id: "rfc8693",
    name: "Token Exchange",
    ref: "RFC 8693",
    body: "IETF",
    detail:
      "No revision is in progress. Work on richer actor chains is in drafts: Actor Profile, which the OAuth working group has adopted, and Actor Chain, which is an individual draft.",
    topics: ["delegation"],
    summary:
      "A token endpoint grant that trades one token for another, and the `act` and `may_act` claims for expressing delegation.",
    agents:
      "The primitive under on-behalf-of flows, ID-JAG, identity chaining and transaction tokens.",
    url: rfc(8693),
  },
  {
    id: "id-jag",
    name: "Identity Assertion JWT Authorization Grant (ID-JAG)",
    ref: "draft-ietf-oauth-identity-assertion-authz-grant",
    body: "IETF",
    topics: ["delegation"],
    summary:
      "An enterprise identity provider issues a short-lived grant that another application’s authorization server exchanges for an access token, with no user redirect. Also called Cross-App Access.",
    agents:
      "Lets a company’s identity provider decide which agent may reach which application for which employee.",
    url: draft("draft-ietf-oauth-identity-assertion-authz-grant"),
  },
  {
    id: "identity-chaining",
    name: "OAuth Identity and Authorization Chaining Across Domains",
    ref: "RFC 10092",
    otherNames: ["draft-ietf-oauth-identity-chaining"],
    body: "IETF",
    topics: ["delegation"],
    summary:
      "Token exchange in one domain yields a JWT grant that is redeemed at another domain’s authorization server.",
    agents:
      "The general mechanism for carrying identity across a trust boundary. ID-JAG is a profile of it.",
    url: rfc(10092),
    related: [
      {
        kind: "source",
        name: "Publication history",
        url: "https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-chaining/history/",
      },
    ],
  },
  {
    id: "txn-tokens",
    name: "Transaction Tokens",
    ref: "draft-ietf-oauth-transaction-tokens",
    body: "IETF",
    topics: ["delegation", "workload"],
    summary:
      "A short-lived, signed token that carries user identity and immutable request context through a call chain inside one trust domain.",
    agents:
      "Stops access tokens being passed between an agent’s internal tools and services while keeping the user’s intent attached.",
    url: draft("draft-ietf-oauth-transaction-tokens"),
  },
  {
    id: "txn-tokens-agents",
    name: "Transaction Tokens for Agents",
    ref: "draft-araut-oauth-transaction-tokens-for-agents",
    body: "IETF",
    topics: ["delegation"],
    summary:
      "Extends transaction tokens with agent context, re-issued at each agent hop.",
    agents: "One of several attempts to record which agents handled a request.",
    url: draft("draft-araut-oauth-transaction-tokens-for-agents"),
  },
  {
    id: "actor-profile",
    name: "OAuth Actor Profile and Actor Chain",
    ref: "draft-ietf-oauth-actor-profile",
    body: "IETF",
    topics: ["delegation"],
    summary:
      "Two proposals to make the `act` claim interoperable: one classifies actor types, the other defines a cryptographically verifiable ordered chain.",
    agents:
      "RFC 8693 treats nested actors as history only. These try to make a multi-agent chain something a resource can rely on.",
    url: draft("draft-ietf-oauth-actor-profile"),
    related: [
      {
        kind: "source",
        name: "OAuth Actor Chain: Protocol and Interoperability",
        url: draft("draft-mw-oauth-actor-chain"),
        note: "Separate individual draft.",
      },
    ],
  },
  {
    id: "delegate-sd-jwt",
    name: "Delegate SD-JWT",
    ref: "draft-ietf-oauth-delegate-sd-jwt",
    body: "IETF",
    topics: ["delegation", "credentials"],
    summary:
      "Lets the holder of an SD-JWT credential delegate it to another holder by making the key-binding JWT itself an SD-JWT.",
    agents:
      "The one adopted OAuth working group document whose abstract names agentic systems.",
    url: draft("draft-ietf-oauth-delegate-sd-jwt"),
  },
  {
    id: "mission-bound",
    name: "Mission-Bound Authorization",
    ref: "draft-mcguinness-oauth-mission",
    body: "IETF",
    topics: ["delegation", "human-in-the-loop", "authorization"],
    summary:
      "The client submits a description of a task. The server derives detailed permissions from it, binds them to an approver’s consent, and ties tokens to the task’s lifecycle.",
    agents:
      "The most active current thread on authorizing a bounded piece of agent work, as opposed to granting standing scopes.",
    url: draft("draft-mcguinness-oauth-mission"),
  },

  /* ───────────── Human in the loop ───────────── */
  {
    id: "rfc8628",
    name: "Device Authorization Grant",
    ref: "RFC 8628",
    body: "IETF",
    topics: ["human-in-the-loop", "core"],
    otherNames: ["device flow"],
    summary:
      "The user approves on a second device by entering a short code while the client polls.",
    agents:
      "The default for headless and command-line agents. Read alongside RFC 10027.",
    url: rfc(8628),
  },
  {
    id: "cross-device-bcp",
    name: "Security of Cross-Device Flows",
    ref: "RFC 10027",
    body: "IETF",
    detail: "BCP 247.",
    topics: ["human-in-the-loop", "guidance"],
    summary:
      "Threats and mitigations for flows where approval happens on a different device from the one being authorized.",
    agents:
      "Covers the consent-phishing risks of device codes and backchannel prompts, which is how agents usually reach humans. New in 2026.",
    url: rfc(10027),
  },
  {
    id: "ciba",
    name: "CIBA",
    ref: "OpenID Connect CIBA Core 1.0",
    body: "OpenID Foundation",
    topics: ["human-in-the-loop"],
    summary:
      "Client-Initiated Backchannel Authentication. The client asks the server to obtain a named user’s approval on their own device, then polls or is called back.",
    agents:
      "The established way for a background agent to ask a person for approval. The IETF agent architecture draft recommends it, while noting it fits approval before a task better than in the middle of one.",
    url: "https://openid.net/specs/openid-client-initiated-backchannel-authentication-core-1_0.html",
  },
  {
    id: "rfc9470",
    name: "Step-Up Authentication Challenge",
    ref: "RFC 9470",
    body: "IETF",
    topics: ["human-in-the-loop"],
    summary:
      "A resource server signals that the user must authenticate more strongly or more recently, with `acr_values` and `max_age`.",
    agents:
      "Lets an API pull a human back in for sensitive operations instead of trusting a long-lived grant.",
    url: rfc(9470),
  },
  {
    id: "rfc9396",
    name: "Rich Authorization Requests",
    ref: "RFC 9396",
    body: "IETF",
    related: [
      {
        name: "OAuth 2.0 RAR Metadata and Error Remediation",
        url: draft("draft-ietf-oauth-rar-metadata-remediation"),
        kind: "companion",
        note: "A draft, adopted by the OAuth working group in August 2026.",
      },
    ],
    topics: ["human-in-the-loop", "authorization"],
    summary:
      "`authorization_details`: a structured JSON description of exactly what is being authorized, in place of coarse scope strings.",
    agents:
      "Consent for one payment or one file, not “payments” or “files.” The base of several agent proposals.",
    url: rfc(9396),
  },
  {
    id: "deferred-token-response",
    name: "Deferred Token Response",
    ref: "draft-ietf-oauth-deferred-token-response",
    body: "IETF",
    topics: ["human-in-the-loop"],
    summary:
      "The token endpoint for any grant may answer “not yet” with a deferral code. The client polls or receives a callback once a decision is made.",
    agents:
      "The OAuth working group’s mechanism for asynchronous and human-in-the-loop approval. Unlike CIBA, the server decides to defer and the client need not name the user.",
    url: draft("draft-ietf-oauth-deferred-token-response"),
  },
  {
    id: "aauth-rosenberg",
    name: "AAuth: Agentic Authorization OAuth 2.1 Extension",
    ref: "draft-rosenberg-oauth-aauth",
    body: "IETF",
    topics: ["human-in-the-loop"],
    summary:
      "A new OAuth 2.1 grant by which an agent obtains a token at the moment of access through a human-in-the-loop approval.",
    agents:
      "One of two unrelated proposals called AAuth. This one extends OAuth.",
    url: draft("draft-rosenberg-oauth-aauth"),
  },
  {
    id: "aauth-hardt",
    name: "AAuth Protocol",
    ref: "draft-hardt-oauth-aauth-protocol",
    body: "IETF",
    topics: ["proof-of-possession", "delegation", "agent-protocol"],
    summary:
      "Not an OAuth extension. Agents sign requests with their own keys and use key-bound tokens, without client registration at each resource.",
    agents:
      "A clean-slate design for agent identity and authorization. One of two unrelated proposals called AAuth. This one does not extend OAuth.",
    url: draft("draft-hardt-oauth-aauth-protocol"),
    related: [
      {
        entry: "aauth-openid",
        kind: "version",
        note: "Continues at the OpenID Foundation; IETF revision -12 is a move notice, and -11 is the last full IETF protocol.",
      },
      {
        kind: "source",
        name: "Author’s repository",
        url: "https://github.com/dickhardt/AAuth/blob/e287b1e5d4616b61e5fcda1ac56b1be14f9d8d06/README.md",
        note: "Reports adoption as an OpenID Foundation working group and a planned migration of specification work; checked 12 November 2026.",
      },
      {
        kind: "source",
        name: "OpenID Foundation: Announcing the Agent Auth (AAuth) Working Group",
        url: "https://openid.net/announcing-the-agent-auth-aauth-working-group/",
        note: "Published November 24, 2026. The draft and its companions are to be put forward as initial contributions, and the group is to decide whether to adopt them.",
      },
      {
        kind: "source",
        name: "OpenID Foundation: AAuth Working Group",
        url: "https://openid.net/wg/aauth/",
        note: "The group’s page, with the notice of decisions for its first meeting on November 30, 2026; checked 1 December 2026.",
      },
    ],
  },

  {
    id: "aauth-openid",
    name: "AAuth Protocol 1.0",
    ref: "AAuth Protocol 1.0 Draft 00",
    body: "OpenID Foundation",
    topics: ["proof-of-possession", "delegation", "agent-protocol"],
    summary:
      "The OpenID AAuth working group’s continuation of the signed-request protocol for agent identity and authorization.",
    agents:
      "In the calendar example the agent signs its own requests. The person server vouches for the user and consent, and the API enforces its own policy.",
    url: "https://openid.net/specs/aauth-protocol-1_0.html",
    related: [
      { entry: "aauth-hardt", kind: "replaces" },
      { entry: "signature-keys-openid", kind: "builds-on" },
    ],
  },

  /* ───────────── Proof of possession ───────────── */
  {
    id: "rfc9449",
    name: "DPoP",
    ref: "RFC 9449",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary:
      "Demonstrating Proof of Possession. Tokens are bound to a client key, and each request carries a signed proof.",
    agents:
      "A token copied alone from a log or a trace is refused by an API that checks the binding.",
    url: rfc(9449),
  },
  {
    id: "as-dpop-required",
    name: "Authorization Server Metadata for Requiring DPoP",
    ref: "draft-ietf-oauth-as-metadata-dpop-required",
    body: "IETF",
    related: [
      {
        entry: "rfc9449",
        kind: "builds-on",
        note: "Its metadata says that a server supports DPoP, not that it requires it.",
      },
      {
        entry: "rfc8414",
        kind: "builds-on",
        note: "The document the new field goes in.",
      },
      {
        entry: "rfc9728",
        kind: "companion",
        note: "Defines the field of the same name that an API publishes.",
      },
    ],
    topics: ["proof-of-possession", "discovery"],
    summary:
      "A metadata field, `dpop_bound_access_tokens_required`, with which an authorization server says that it issues only DPoP-bound tokens and refuses a token request without a proof.",
    agents:
      "An agent can learn before it starts that a server requires DPoP. One that does not support DPoP can stop before it asks a user to approve anything.",
    url: draft("draft-ietf-oauth-as-metadata-dpop-required"),
  },
  {
    id: "rfc8705",
    name: "Mutual TLS and Certificate-Bound Tokens",
    ref: "RFC 8705",
    body: "IETF",
    topics: ["proof-of-possession", "workload"],
    otherNames: ["mTLS"],
    summary:
      "Client authentication with a TLS certificate, and access tokens bound to that certificate.",
    agents:
      "Sender-constraining for agents that already have workload certificates.",
    url: rfc(8705),
  },
  {
    id: "rfc9440",
    name: "Client-Cert HTTP Header Field",
    ref: "RFC 9440",
    body: "IETF",
    detail: "Informational.",
    topics: ["proof-of-possession"],
    summary:
      "How a trusted proxy forwards a client certificate from mutual TLS to a backend server.",
    agents:
      "The backend can check a certificate-bound token when a trusted proxy terminates the client’s TLS connection.",
    url: rfc(9440),
  },
  {
    id: "rfc7517",
    name: "JSON Web Key",
    ref: "RFC 7517",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary: "A JSON representation of a cryptographic key and its properties.",
    agents: "One way an agent can send a public key when it requests access.",
    url: rfc(7517),
  },
  {
    id: "rfc7518",
    name: "JSON Web Algorithms",
    ref: "RFC 7518",
    body: "IETF",
    related: [
      {
        name: "RFC 9864, Fully-Specified Algorithms for JOSE and COSE",
        url: rfc(9864),
        kind: "updated-by",
        note: "Defines identifiers that specify the algorithm and curve together, including Ed25519 and Ed448.",
      },
    ],
    topics: ["proof-of-possession"],
    summary:
      "Defines algorithms and identifiers used by JSON Web Signatures, Encryption and Keys.",
    agents:
      "GNAP’s web profile requires support for the PS256 signature algorithm.",
    url: rfc(7518),
  },
  {
    id: "rfc9421",
    name: "HTTP Message Signatures",
    ref: "RFC 9421",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary:
      "A general way to sign selected parts of an HTTP request or response.",
    agents:
      "The building block under GNAP’s web profile, Web Bot Auth, the WIMSE HTTP signature profile, AAuth, and the card networks’ agent protocols.",
    url: rfc(9421),
  },
  {
    id: "rfc9530",
    name: "Digest Fields",
    ref: "RFC 9530",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary:
      "Defines HTTP fields for carrying a digest of message content or a representation.",
    agents:
      "A message signature can cover Content-Digest to protect the request body.",
    url: rfc(9530),
  },
  {
    id: "rfc7638",
    name: "JWK Thumbprint",
    ref: "RFC 7638",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary: "A canonical hash of a JSON Web Key.",
    agents:
      "How DPoP and related schemes refer to the key a token is bound to.",
    url: rfc(7638),
  },
  {
    id: "signature-key",
    name: "HTTP Signature Keys",
    ref: "draft-hardt-httpbis-signature-key",
    body: "IETF",
    topics: ["proof-of-possession"],
    summary:
      "A header for conveying or referencing the public key that verifies an HTTP message signature.",
    agents:
      "The IETF predecessor of the OpenID Signature Keys specification used by AAuth.",
    url: draft("draft-hardt-httpbis-signature-key"),
    related: [
      {
        entry: "signature-keys-openid",
        kind: "version",
        note: "IETF revision -10 is a move notice; -09 is the last full IETF specification.",
      },
    ],
  },
  {
    id: "signature-keys-openid",
    name: "OpenID Signature Keys 1.0",
    ref: "OpenID Signature Keys 1.0 Draft 01",
    body: "OpenID Foundation",
    topics: ["proof-of-possession"],
    summary:
      "The OpenID AAuth working group’s continuation of HTTP Signature Keys, for conveying or discovering a signer’s key.",
    agents:
      "AAuth uses the jwt scheme. The verifier checks the issuer’s signature on the token, then uses the key in the token to check the agent’s HTTP signature.",
    url: "https://openid.net/specs/openid-signature-keys-1_0.html",
    related: [{ entry: "signature-key", kind: "replaces" }],
  },

  /* ───────────── Workload identity ───────────── */
  {
    id: "spiffe",
    name: "SPIFFE",
    ref: "SPIFFE specifications",
    body: "CNCF",
    related: [
      {
        name: "SPIFFE Broker API",
        url: "https://spiffe.io/docs/latest/spiffe-specs/spiffe_broker_api/",
        kind: "source",
        note: "Incubating.",
      },
      {
        name: "SPIFFE Filesystem Delivery",
        url: "https://spiffe.io/docs/latest/spiffe-specs/spiffe_filesystem_delivery/",
        kind: "source",
        note: "Incubating.",
      },
    ],
    topics: ["workload"],
    summary:
      "Secure Production Identity Framework for Everyone: a URI naming scheme for workloads, short-lived identity documents, and a local API for obtaining them without a bootstrap secret.",
    agents:
      "The de facto workload identifier reused by the IETF agent architecture draft, cloud agent-identity products and agent gateways.",
    url: "https://spiffe.io/docs/latest/spiffe-about/overview/",
  },
  {
    id: "spire",
    name: "SPIRE",
    ref: "SPIRE 1.17",
    body: "CNCF",
    // Evidence for the level: the project's README says "SPIRE is a graduated project of the Cloud
    // Native Computing Foundation". This is the project as a whole, not each plugin or flagged feature.
    level: "stable",
    topics: ["workload", "kubernetes"],
    summary:
      "The reference implementation of SPIFFE: a server and per-node agents that attest workloads and issue identities.",
    agents: "The usual way to run SPIFFE yourself, on Kubernetes or elsewhere.",
    url: "https://github.com/spiffe/spire",
    related: [
      {
        name: "SPIRE agent configuration",
        kind: "source",
        url: "https://github.com/spiffe/spire/blob/v1.17.0/doc/spire_agent.md",
        note: "The experimental enable_wit_svids option defaults to false.",
      },
      {
        name: "SPIRE server configuration",
        kind: "source",
        url: "https://github.com/spiffe/spire/blob/v1.17.0/doc/spire_server.md",
        note: "The server also has to enable WIT-SVIDs.",
      },
    ],
  },
  {
    id: "wimse-arch",
    name: "WIMSE Architecture",
    ref: "draft-ietf-wimse-arch",
    body: "IETF",
    topics: ["workload"],
    summary:
      "Architecture and terminology for workload identity and for propagating security context between workloads.",
    agents:
      "Includes a section on agents: each hop in an agent chain must explicitly scope and re-bind the security context. draft-ietf-wimse-arch-09 adds that agents to be audited, revoked or governed separately should not share a workload identity.",
    url: draft("draft-ietf-wimse-arch"),
  },
  {
    id: "wimse-aims",
    name: "AI Identity Management System (AIMS)",
    ref: "draft-ietf-wimse-aims",
    body: "IETF",
    related: [
      {
        name: "draft-klrc-aiagent-auth",
        url: draft("draft-klrc-aiagent-auth"),
        kind: "replaces",
        note: "The individual draft, before adoption.",
      },
    ],
    topics: ["workload", "delegation", "guidance"],
    summary:
      "Defines no new protocol. Describes how existing ones compose for agents: workload identity for the agent, OAuth for authorization, transaction tokens inside a domain, identity chaining across domains.",
    agents:
      "The closest thing to an IETF reference architecture for agent authentication and authorization. Its opening position: agents are workloads.",
    url: draft("draft-ietf-wimse-aims"),
  },
  {
    id: "wimse-creds",
    name: "WIMSE Workload Credentials",
    ref: "draft-ietf-wimse-workload-creds",
    body: "IETF",
    topics: ["workload", "proof-of-possession"],
    summary:
      "Defines the Workload Identity Token (a key-bound JWT) and the Workload Identity Certificate.",
    agents:
      "A workload identity that can pass through proxies without becoming a bearer token.",
    url: draft("draft-ietf-wimse-workload-creds"),
  },
  {
    id: "wimse-id",
    name: "WIMSE Workload Identifier",
    ref: "draft-ietf-wimse-identifier",
    body: "IETF",
    topics: ["workload"],
    summary:
      "Defines the identifier a workload credential carries: an absolute URI whose authority names a trust domain and whose path names the workload within it. Allows more than one scheme, `spiffe` among them, and defines a `wimse` scheme.",
    agents:
      "The name an agent’s workload credential gives it. A receiver compares the whole URI, trust domain included, not the path alone.",
    url: draft("draft-ietf-wimse-identifier"),
  },
  {
    id: "wimse-wpt",
    name: "Workload Proof Token",
    ref: "draft-ietf-wimse-wpt",
    body: "IETF",
    topics: ["workload", "proof-of-possession"],
    summary:
      "A short-lived signed JWT that proves possession of the key in a Workload Identity Token and binds to one request.",
    agents: "The workload equivalent of a DPoP proof.",
    url: draft("draft-ietf-wimse-wpt"),
  },
  {
    id: "wimse-httpsig",
    name: "WIMSE HTTP Signatures",
    ref: "draft-ietf-wimse-http-signature",
    body: "IETF",
    topics: ["workload", "proof-of-possession"],
    summary:
      "Workload-to-workload authentication using HTTP Message Signatures with the Workload Identity Token key. Responses can be signed too.",
    agents:
      "End-to-end caller authentication through TLS-terminating gateways.",
    url: draft("draft-ietf-wimse-http-signature"),
  },
  {
    id: "wimse-mtls",
    name: "WIMSE Mutual TLS",
    ref: "draft-ietf-wimse-mutual-tls",
    body: "IETF",
    topics: ["workload", "proof-of-possession"],
    summary:
      "Workload-to-workload authentication at the transport layer: mutual TLS with the X.509 Workload Identity Certificate.",
    agents:
      "The choice where nothing between two workloads ends the TLS session. Where a gateway or a mesh does, the certificate it sees may be an intermediary’s.",
    url: draft("draft-ietf-wimse-mutual-tls"),
  },
  {
    id: "wimse-practices",
    name: "Workload Identity Practices",
    ref: "draft-ietf-wimse-workload-identity-practices",
    body: "IETF",
    detail: "It would be the first WIMSE RFC.",
    topics: ["workload", "guidance", "kubernetes"],
    summary:
      "A survey of how credentials reach workloads today without long-lived secrets: Kubernetes projected tokens, cloud metadata services, SPIFFE, CI/CD OIDC.",
    agents:
      "A vendor-neutral description of the patterns in the deployment guides of this site.",
    url: draft("draft-ietf-wimse-workload-identity-practices"),
  },
  {
    id: "wag",
    name: "Workload Authorization Grant",
    ref: "draft-carleton-workload-authz-grant",
    body: "IETF",
    related: [
      {
        entry: "rfc7523",
        kind: "builds-on",
        note: "The JWT bearer grant it uses.",
      },
      {
        entry: "id-jag",
        kind: "builds-on",
        note: "Its audience, scope and tenant claims, and the metadata a server advertises the grant with.",
      },
      {
        name: "WIMSE interim meeting minutes",
        url: "https://datatracker.ietf.org/doc/minutes-interim-2026-wimse-02-202610071600/",
        kind: "source",
        note: "The draft was presented to the WIMSE working group on 7 October 2026.",
      },
      {
        name: "WIMSE interim meeting poll",
        url: "https://datatracker.ietf.org/doc/polls-interim-2026-wimse-02-202610071700/",
        kind: "source",
        note: "Asked whether they were interested in the problem, with this draft as a starting point: 16 yes, none no, 2 no opinion.",
      },
      {
        name: "WIMSE minutes, IETF 127",
        url: "https://datatracker.ietf.org/doc/minutes-127-wimse-202611182200/",
        kind: "source",
        note: "Presented on 18 November 2026, as proposed work rather than a working group document. The discussion included how it relates to ID-JAG.",
      },
      {
        name: "MCP Workload Identity Federation",
        url: "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/experimental/workload-identity-federation.mdx",
        kind: "companion",
        note: "An experimental MCP extension for a client acting as itself. It uses the Workload Authorization Grant and links to the editor’s copy.",
      },
    ],
    topics: ["workload"],
    otherNames: ["WAG"],
    summary:
      "The platform that runs a workload signs a short-lived JWT naming it. The workload presents it as a JWT bearer grant at the token endpoint of an authorization server that was set up once to trust the platform. The server does not turn a workload away for being new to it.",
    agents:
      "Written for agent platforms: each agent reaches a third party’s API under its own identifier, without being registered there one by one. It covers an agent acting as itself, not for a person.",
    url: draft("draft-carleton-workload-authz-grant"),
  },

  /* ───────────── Kubernetes ───────────── */
  {
    id: "k8s-sa-tokens",
    name: "Bound ServiceAccount Tokens",
    ref: "Kubernetes TokenRequest API",
    body: "Kubernetes",
    related: [
      {
        name: "Removed feature gates",
        url: "https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates-removed/",
        kind: "source",
        note: "The releases in which TokenRequest, projected tokens and issuer discovery became GA.",
      },
    ],
    topics: ["kubernetes", "workload"],
    summary:
      "Short-lived, audience-scoped JWTs bound to a specific pod and delivered by the kubelet through a projected volume. The cluster publishes OIDC discovery metadata so outsiders can verify them.",
    agents:
      "Every pod already has a signed identity document. Workload identity federation turns it into access elsewhere, with no long-lived secret to provision for the pod.",
    url: "https://kubernetes.io/docs/reference/access-authn-authz/service-accounts-admin/",
  },
  {
    id: "k8s-pod-certificates",
    name: "Pod Certificates",
    ref: "Kubernetes KEP-4317",
    body: "Kubernetes",
    topics: ["kubernetes", "workload", "proof-of-possession"],
    otherNames: ["mTLS"],
    summary:
      "The kubelet generates a key, requests a certificate for the pod from a named signer, writes it into a projected volume and rotates it.",
    agents:
      "Native X.509 identity for every pod with no sidecar or node agent: the building block for mutual TLS between agents and tools.",
    url: "https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/",
  },
  {
    id: "k8s-clustertrustbundle",
    name: "ClusterTrustBundle",
    ref: "Kubernetes KEP-3257",
    body: "Kubernetes",
    topics: ["kubernetes", "workload"],
    summary:
      "A cluster-scoped object holding X.509 trust anchors, mountable into pods through a projected volume.",
    agents: "The trust-distribution half of Pod Certificates.",
    url: "https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/#cluster-trust-bundles",
  },
  {
    id: "k8s-structured-authn",
    name: "Structured Authentication Configuration",
    ref: "Kubernetes KEP-3331",
    body: "Kubernetes",
    related: [
      {
        name: "KEP-3221, Structured Authorization Configuration",
        url: "https://github.com/kubernetes/enhancements/tree/master/keps/sig-auth/3221-structured-authorization-configuration",
        kind: "companion",
        note: "For authorization. GA since v1.32.",
      },
    ],
    topics: ["kubernetes"],
    summary:
      "A configuration file for the API server that accepts multiple JWT issuers with CEL-based claim validation and mapping.",
    agents:
      "How tokens from an external identity provider, including an agent platform’s, can authenticate to the Kubernetes API without a webhook.",
    url: "https://kubernetes.io/docs/reference/access-authn-authz/authentication/#using-authentication-configuration",
  },
  {
    id: "k8s-agent-sandbox",
    name: "Agent Sandbox",
    ref: "kubernetes-sigs/agent-sandbox",
    body: "Kubernetes",
    topics: ["kubernetes"],
    summary:
      "A SIG Apps project: a `Sandbox` resource for isolated, stateful, single-pod agent runtimes, with templates, claims and warm pools.",
    agents:
      "Templates turn off service account token mounting by default and generate a network policy that blocks cluster-internal and metadata addresses.",
    url: "https://github.com/kubernetes-sigs/agent-sandbox",
  },
  {
    id: "kube-agentic-networking",
    name: "Kube Agentic Networking",
    ref: "kubernetes-sigs/kube-agentic-networking",
    body: "Kubernetes",
    topics: ["kubernetes", "authorization"],
    summary:
      "APIs for agent-to-tool and agent-to-agent traffic policy, with a reference implementation supporting tool-level MCP authorization and SPIFFE-based agent identity.",
    agents:
      "Where per-tool policy for agents is being worked out at the Kubernetes API level.",
    url: "https://github.com/kubernetes-sigs/kube-agentic-networking",
  },
  {
    id: "agentgateway",
    name: "agentgateway",
    ref: "agentgateway 1.x",
    body: "Linux Foundation",
    topics: ["kubernetes", "authorization", "agent-protocol"],
    summary:
      "An open-source proxy for model, MCP and A2A traffic. It can act as an MCP resource server, call an external policy engine per tool call, perform token exchange and ID-JAG, and run as an egress proxy.",
    agents:
      "A concrete place to enforce much of what this site describes without changing agent code.",
    url: "https://github.com/agentgateway/agentgateway",
  },

  /* ───────────── Cloud and CI platforms ───────────── */
  {
    id: "aws-iam-roles",
    name: "AWS IAM Roles",
    ref: "IAM User Guide",
    body: "AWS",
    detail:
      "Platform documentation. Each compute service documents how it delivers a role’s credentials to code.",
    topics: ["workload"],
    summary:
      "An AWS identity with permissions and no long-term credentials of its own. Whoever assumes a role receives temporary security credentials for that session. Compute services such as Lambda and EC2 assume a role attached to the function or instance and supply its credentials to the code.",
    agents:
      "Native workload identity on AWS: an agent running there calls AWS APIs without an access key being provisioned for it. Using a role inside AWS is not federation.",
    url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html",
  },
  {
    id: "aws-oidc-federation",
    name: "AWS OIDC Federation",
    ref: "IAM OIDC identity providers",
    body: "AWS",
    detail:
      "Platform documentation. The role’s trust policy decides which tokens from the issuer are accepted.",
    topics: ["workload"],
    summary:
      "An IAM OIDC identity provider registers an outside issuer with an AWS account. A workload holding a JWT from that issuer exchanges it for temporary security credentials that map to an IAM role.",
    agents:
      "The way into AWS for CI jobs, Kubernetes pods and workloads on other clouds. The conditions the trust policy puts on audience and subject are the security boundary.",
    url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc.html",
  },
  {
    id: "aws-sts-web-identity",
    name: "AWS Web Identity Exchange",
    ref: "STS AssumeRoleWithWebIdentity",
    body: "AWS",
    detail:
      "API reference. Sessions last one hour by default, and from 15 minutes up to the maximum set on the role.",
    topics: ["workload"],
    summary:
      "The Security Token Service operation that takes a web identity token and a role, and returns an access key ID, a secret access key and a session token. The call itself is not signed with AWS credentials.",
    agents:
      "What comes back signs AWS API requests. It is not an OAuth bearer access token, which matters to any agent framework that expects one.",
    url: "https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html",
  },
  {
    id: "aws-outbound-federation",
    name: "AWS Outbound Identity Federation",
    ref: "STS GetWebIdentityToken",
    body: "AWS",
    detail:
      "Has to be enabled for the account before a token can be requested. Not available on the STS global endpoint.",
    related: [
      {
        name: "Getting started with outbound identity federation",
        url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_outbound_getting_started.html",
        kind: "source",
        note: "Enabling the feature, and the global endpoint.",
      },
    ],
    topics: ["workload"],
    summary:
      "AWS as the identity provider. A workload that already has AWS credentials calls `GetWebIdentityToken` for a short-lived signed JWT naming its IAM principal, for an audience it specifies. Outside services verify the token against keys published under an issuer URL specific to the account.",
    agents:
      "Lets an agent on AWS prove its identity to a service outside AWS, where the token is exchanged for that service’s own credential.",
    url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_outbound.html",
  },
  {
    id: "gcp-wif",
    name: "Google Cloud Workload Identity Federation",
    ref: "Google Cloud IAM",
    body: "Google Cloud",
    detail: "Platform documentation.",
    related: [
      { entry: "rfc8693", kind: "builds-on", note: "For the token exchange." },
    ],
    topics: ["workload"],
    summary:
      "Workloads outside Google Cloud present a credential from their own identity provider to Google’s Security Token Service, which returns a federated access token. A workload identity pool provider holds the trust in the outside issuer and the conditions on its attributes.",
    agents:
      "The way into Google Cloud without a service account key, from AWS, Azure, GitHub, GitLab, Kubernetes clusters, or any OIDC or SAML 2.0 identity provider.",
    url: "https://docs.cloud.google.com/iam/docs/workload-identity-federation",
  },
  {
    id: "gcp-wif-x509",
    name: "Google Cloud Federation with X.509 Certificates",
    ref: "Google Cloud IAM",
    body: "Google Cloud",
    detail:
      "Platform documentation. The workload authenticates over mutual TLS with a certificate that chains to a registered trust anchor.",
    topics: ["workload"],
    otherNames: ["mTLS"],
    summary:
      "Workload Identity Federation with a client certificate in place of a token. An administrator registers certificate authorities as trust anchors, and a workload holding a certificate that chains to one obtains short-lived Google Cloud credentials over a mutual TLS connection.",
    agents:
      "Federation without a JWT or OIDC discovery. Trust rests on a certificate chain, and the workload has to hold the private key, not only a copy of the certificate.",
    url: "https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-x509-certificates",
  },
  {
    id: "gcp-auth",
    name: "Authentication on Google Cloud",
    ref: "Google Cloud authentication",
    body: "Google Cloud",
    detail: "Platform documentation.",
    related: [
      {
        name: "How Application Default Credentials works",
        url: "https://docs.cloud.google.com/docs/authentication/application-default-credentials",
        kind: "source",
        note: "On Google Cloud, it gets credentials from the metadata server.",
      },
    ],
    topics: ["workload"],
    summary:
      "How code gets credentials on Google Cloud. A service account attached to the resource is the workload’s identity, and client libraries find its credentials through Application Default Credentials, which asks the metadata server.",
    agents:
      "Native workload identity on Google Cloud. Google recommends it for code running there, and Workload Identity Federation for code running on-premises or on another cloud.",
    url: "https://docs.cloud.google.com/docs/authentication",
  },
  {
    id: "entra-wif",
    name: "Microsoft Entra Workload Identity Federation",
    ref: "Microsoft Entra Workload ID",
    body: "Microsoft",
    detail:
      "Platform documentation. The issuer, subject and audience of the incoming token must match the configured values exactly, case included; wildcards are not supported. The one exception is in preview: a flexible federated identity credential can match the subject of a GitHub, GitLab or Terraform Cloud token with wildcards. For GitHub it must also match the repository’s ID or its owner’s ID.",
    related: [
      {
        name: "Create a trust relationship with an external identity provider",
        url: "https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation-create-trust",
        kind: "source",
        note: "Wildcards are not supported in any property.",
      },
      {
        name: "Flexible federated identity credentials",
        url: "https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-flexible-federated-identity-credentials",
        kind: "source",
        note: "The exception, in preview, and the claims it must also match.",
      },
    ],
    topics: ["workload"],
    summary:
      "An app registration or a user-assigned managed identity is configured, through a federated identity credential, to trust tokens from an outside issuer. The workload sends that token as the client assertion on a client credentials request and receives a Microsoft Entra access token.",
    agents:
      "The way into Microsoft Entra without a client secret or certificate, from Kubernetes, GitHub Actions, Google Cloud, AWS or SPIFFE.",
    url: "https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation",
  },
  {
    id: "azure-managed-identities",
    name: "Azure Managed Identities",
    ref: "Managed identities for Azure resources",
    body: "Microsoft",
    detail: "Platform documentation.",
    related: [
      {
        name: "How managed identities work on Azure virtual machines",
        url: "https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/how-managed-identities-work-vm",
        kind: "source",
        note: "The local endpoint a virtual machine’s code asks for tokens.",
      },
    ],
    topics: ["workload"],
    summary:
      "An identity in Microsoft Entra that Azure creates for a resource, or that you create and assign to one. Code on the resource gets Microsoft Entra tokens through MSAL or the Azure Identity library, with no secret. On a virtual machine they come from a local endpoint. Azure manages the underlying credentials, which you never handle.",
    agents:
      "Native workload identity on Azure. A user-assigned managed identity can also be what federation from outside maps onto.",
    url: "https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview",
  },
  {
    id: "github-actions-oidc",
    name: "OpenID Connect in GitHub Actions",
    ref: "GitHub Actions OIDC",
    body: "GitHub",
    detail:
      "Platform documentation. A job needs the `id-token: write` permission to request its token.",
    related: [
      {
        name: "OpenID Connect reference",
        url: "https://docs.github.com/en/actions/reference/security/oidc",
        kind: "source",
        note: "The `id-token: write` permission, and the issuer every repository shares.",
      },
    ],
    topics: ["workload"],
    summary:
      "GitHub’s OIDC provider issues a job a signed JWT whose claims name the repository, the branch or environment, and the workflow. A cloud or other service that trusts the issuer exchanges it for short-lived access.",
    agents:
      "The identity of an agent that runs in a CI job. One issuer serves every repository on GitHub.com, so the receiving trust rule has to name the repository.",
    url: "https://docs.github.com/en/actions/concepts/security/openid-connect",
  },

  /* ───────────── MCP ───────────── */
  {
    id: "mcp-authorization",
    name: "MCP Authorization",
    ref: "MCP specification 2026-07-28",
    body: "MCP",
    related: [
      {
        name: "A More Predictable Release Cycle for MCP",
        url: "https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/",
        kind: "source",
        note: "The next release date, published November 11, 2026.",
      },
    ],
    topics: ["agent-protocol", "discovery", "core"],
    summary:
      "A profile of OAuth 2.1 for HTTP transports. The MCP server is a resource server, discovered through protected resource metadata; clients identify themselves with Client ID Metadata Documents; tokens are bound to one server.",
    agents:
      "The most widely implemented authorization profile written specifically for agents and tools.",
    url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
  },
  {
    id: "mcp-ema",
    name: "MCP Enterprise-Managed Authorization",
    ref: "io.modelcontextprotocol/enterprise-managed-authorization",
    body: "MCP",
    related: [
      {
        entry: "id-jag",
        kind: "builds-on",
        note: "The grant this extension applies.",
      },
    ],
    topics: ["agent-protocol", "delegation"],
    summary:
      "An MCP client exchanges the user’s single sign-on token at the enterprise identity provider for an ID-JAG, then redeems it at the MCP server’s authorization server.",
    agents:
      "Central, administrator-controlled access for workforce agents, with no per-server consent prompts.",
    url: "https://github.com/modelcontextprotocol/ext-auth",
  },
  {
    id: "mcp-client-credentials",
    name: "MCP OAuth Client Credentials",
    ref: "io.modelcontextprotocol/oauth-client-credentials",
    body: "MCP",
    topics: ["agent-protocol", "workload"],
    summary:
      "Machine-to-machine access to MCP servers with pre-registered clients. A signed JWT assertion is the recommended way to authenticate.",
    agents: "The sanctioned path for agents with no human present.",
    url: "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/oauth-client-credentials/2026-07-28/oauth-client-credentials.mdx",
  },
  {
    id: "mcp-elicitation",
    name: "MCP URL-Mode Elicitation",
    ref: "MCP specification 2026-07-28, Elicitation",
    body: "MCP",
    // Evidence for the level: the 2026-07-28 Elicitation page says of URL mode, "Its design and
    // implementation may change in future protocol revisions". The revision is final; this feature
    // of it is not yet settled by its maintainers' own statement.
    level: "emerging",
    related: [
      {
        name: "MCP specification 2026-07-28, Multi Round-Trip Requests",
        url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr",
        kind: "companion",
        note: "Defines `InputRequiredResult`, `inputRequests`, `inputResponses` and `requestState`, which carry an elicitation and the retry that answers it.",
      },
    ],
    topics: ["agent-protocol", "human-in-the-loop"],
    summary:
      "A server asks the client to send the user to a URL for an interaction that must not pass through the client: third-party sign-in, entering a secret, a payment.",
    agents: "Keeps downstream credentials out of the agent and the model.",
    url: "https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation",
  },
  // Read on 17 November 2026: the proposal's own text at the head of its pull
  // request, which says "Status: Draft" and "Created: 2025-12-05", and the pull
  // requests themselves, both open. Read again on 1 December 2026: the
  // authorization extensions repository merged its pull request 38 that day,
  // and its README on main lists the profile under "Experimental". The
  // proposal's own pull request has not merged.
  {
    id: "mcp-dpop",
    name: "MCP DPoP Profile",
    ref: "SEP-1932",
    body: "MCP",
    related: [
      {
        entry: "rfc9449",
        kind: "builds-on",
        note: "Unchanged: the profile adds no claims and no proof material.",
      },
      {
        name: "Mark DPoP as experimental extension (ext-auth pull request 38)",
        url: "https://github.com/modelcontextprotocol/ext-auth/pull/38",
        kind: "source",
        note: "Merged on December 1, 2026. It publishes the profile as an experimental extension, the stage MCP keeps for prototypes.",
      },
      {
        name: "DPoP Profile for MCP, as an experimental extension",
        url: "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/experimental/dpop.mdx",
        kind: "source",
        note: "The profile’s text in the authorization extensions repository. Experimental extensions may change or be withdrawn at any time, without notice.",
      },
    ],
    topics: ["agent-protocol", "proof-of-possession"],
    summary:
      "An optional MCP extension for DPoP-bound access tokens. A client gets its tokens with a DPoP proof and retries when a server asks for a nonce. An MCP server refuses a proof whose `iat` is more than five minutes from its own clock.",
    agents:
      "MCP’s own authorization sends a bearer token, which works for whoever copies it. This would let an MCP server refuse one copied out of a log.",
    url: "https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1932",
  },

  /* ───────────── Agent protocols ───────────── */
  {
    id: "a2a",
    name: "Agent2Agent (A2A) Protocol",
    ref: "A2A 1.0",
    body: "Linux Foundation",
    related: [
      {
        name: "A2A repository README",
        url: "https://github.com/a2aproject/A2A/blob/main/README.md",
        kind: "source",
        note: "Names the project part of the Agentic AI Foundation.",
      },
      {
        name: "A2A v1.1.0-rc",
        url: "https://github.com/a2aproject/A2A/releases/tag/v1.1.0-rc",
        kind: "source",
        note: "The release candidate's tag, of October 29, 2026.",
      },
    ],
    topics: ["agent-protocol", "discovery"],
    summary:
      "Agents publish an Agent Card declaring their skills and security schemes (API key, HTTP, OAuth 2.0, OpenID Connect, mutual TLS). Cards can be signed. A task state signals that further authorization is needed.",
    agents:
      "Defines how requirements are declared between agents, and leaves obtaining credentials to OAuth and its relatives.",
    url: "https://a2a-protocol.org/v1.0.1/specification/",
  },
  {
    id: "web-bot-auth",
    name: "Web Bot Auth",
    ref: "draft-ietf-webbotauth-httpsig-protocol",
    body: "IETF",
    topics: ["agent-protocol", "proof-of-possession"],
    summary:
      "Automated clients sign requests with HTTP Message Signatures and point to a published key directory with a `Signature-Agent` header.",
    agents:
      "The one IETF mechanism for an agent to prove to an arbitrary website which operator it belongs to. Identification only.",
    url: draft("draft-ietf-webbotauth-httpsig-protocol"),
  },
  {
    id: "scim-agents",
    name: "SCIM Agent Resource",
    ref: "draft-wzdk-scim-agent-resource",
    body: "IETF",
    topics: ["agent-protocol", "guidance"],
    summary:
      "A SCIM resource type for agents, so identity systems can create, update and remove agent identities across applications.",
    agents:
      "The lifecycle half that OAuth does not cover: provisioning an agent and, more importantly, deprovisioning it.",
    url: draft("draft-wzdk-scim-agent-resource"),
  },
  {
    id: "agntcy-identity",
    name: "AGNTCY Identity",
    ref: "AGNTCY Identity",
    body: "Linux Foundation",
    topics: ["agent-protocol", "credentials"],
    summary:
      "Identities for agents and MCP servers backed by verifiable credentials, with a resolver for verification.",
    agents:
      "One of several attempts at portable agent identity outside a single identity provider.",
    url: "https://github.com/agntcy/identity",
  },

  /* ───────────── Fine-grained authorization ───────────── */
  {
    id: "biscuit",
    name: "Biscuit",
    ref: "Biscuit 3.x · Datalog 3.3",
    body: "Eclipse Foundation",
    // Evidence for the level: the README at b0f8521 says
    // "The stable version of the specification is at SPECIFICATIONS.md".
    // Eclipse lists the project as Incubating; that process stage is distinct
    // from the stability of this pinned specification.
    level: "stable",
    related: [
      {
        name: "Biscuit project status and implementation support",
        url: "https://github.com/eclipse-biscuit/biscuit/blob/b0f852155eb6c3ddc9df4911423dd19dd84c755d/README.md",
        kind: "source",
        note: "Names the stable specification and lists feature support by implementation.",
      },
      {
        name: "Biscuit’s Datalog dialect",
        url: "https://github.com/eclipse-biscuit/biscuit/blob/b0f852155eb6c3ddc9df4911423dd19dd84c755d/SPECIFICATIONS.md#logic-language",
        kind: "source",
      },
      {
        name: "Biscuit’s Protocol Buffers schema",
        url: "https://github.com/eclipse-biscuit/biscuit/blob/b0f852155eb6c3ddc9df4911423dd19dd84c755d/schema.proto",
        kind: "source",
      },
      {
        name: "Protocol Buffers encoding",
        url: "https://protobuf.dev/programming-guides/encoding/",
        kind: "source",
      },
      {
        name: "Eclipse Biscuit project",
        url: "https://projects.eclipse.org/projects/technology.biscuit",
        kind: "source",
        note: "Lists the project’s foundation process stage as Incubating.",
      },
    ],
    topics: ["delegation", "authorization"],
    summary:
      "A bearer token whose holder can append restrictions without contacting its issuer. The receiving service verifies the token, evaluates every check, and applies its own authorization policy.",
    agents:
      "Lets an orchestrator give a worker a narrower credential. The original token keeps its authority, and the restricted token does not by itself identify the worker.",
    url: "https://github.com/eclipse-biscuit/biscuit/blob/b0f852155eb6c3ddc9df4911423dd19dd84c755d/SPECIFICATIONS.md",
  },
  {
    id: "authzen",
    name: "AuthZEN Authorization API",
    ref: "OpenID AuthZEN Authorization API 1.0",
    body: "OpenID Foundation",
    topics: ["authorization"],
    summary:
      "A standard interface between a policy enforcement point and a policy decision point: subject, action, resource, context in; decision out.",
    agents:
      "Lets a gateway or MCP server ask any policy engine “may this agent call this tool with these arguments for this user?”",
    url: "https://openid.net/specs/authorization-api-1_0-final.html",
  },
  {
    id: "coaz-framework",
    name: "COAZ Framework",
    ref: "OpenID AuthZEN COAZ Framework 1.0",
    body: "OpenID Foundation",
    topics: ["authorization"],
    summary:
      "Defines how mappings turn an operation’s inputs into AuthZEN authorization requests, using fixed values or expressions.",
    agents:
      "Provides the common mapping rules. A binding defines the inputs and behavior for a particular protocol.",
    url: "https://openid.github.io/authzen/authzen-coaz-framework-1_0",
    related: [
      { kind: "builds-on", entry: "authzen" },
      { kind: "companion", entry: "coaz-mcp" },
      {
        kind: "source",
        name: "AuthZEN working group specifications",
        url: "https://openid.net/wg/authzen/specifications/",
      },
    ],
  },
  {
    id: "coaz-mcp",
    name: "COAZ Binding for MCP",
    ref: "OpenID AuthZEN COAZ-MCP",
    body: "OpenID Foundation",
    topics: ["authorization", "agent-protocol"],
    summary:
      "Maps MCP requests to AuthZEN authorization requests. A tool’s _meta object can declare a mapping that includes selected arguments in the authorization request.",
    agents:
      "Addresses the gap MCP itself leaves open: there is no per-tool permission model in the core specification.",
    url: "https://openid.github.io/authzen/authzen-coaz-mcp-binding-1_0",
    related: [{ kind: "builds-on", entry: "coaz-framework" }],
  },
  {
    id: "authzen-access-request",
    name: "AuthZEN Access Request and Approval Profile",
    ref: "OpenID AuthZEN Access Request and Approval Profile 1.0",
    body: "OpenID Foundation",
    topics: ["authorization", "human-in-the-loop"],
    summary:
      "Lets an enforcement point submit an access request after a denial the decision point marks requestable. A task handle tracks the approval workflow, and the request is evaluated again after approval. Until then the denial stays a denial.",
    agents:
      "Covers an agent denied a tool it has just found: it asks for access, keeps working, and is evaluated again once the request is approved.",
    url: "https://openid.github.io/authzen/authzen-access-request-approval-profile-1_0.html",
    related: [
      { kind: "builds-on", entry: "authzen" },
      {
        kind: "source",
        name: "AuthZEN working group specifications",
        url: "https://openid.net/wg/authzen/specifications/",
      },
    ],
  },
  {
    id: "authzen-obligations",
    name: "AuthZEN Obligations Core",
    ref: "OpenID AuthZEN Obligations Core 1.0",
    body: "OpenID Foundation",
    topics: ["authorization"],
    summary:
      "Lets a decision point attach mandatory actions to a decision, which the enforcement point must perform to honor it, and says how the two sides agree on the ones they support. A companion profile defines the step-up, notification and session-termination obligations.",
    agents:
      "A way for a policy decision to require more than yes or no, such as a step-up before an agent’s action goes ahead.",
    url: "https://openid.github.io/authzen/authzen-obligations-core-1_0.html",
    related: [
      { kind: "builds-on", entry: "authzen" },
      {
        kind: "companion",
        name: "AuthZEN Obligations Core: Standard Types Profile",
        url: "https://openid.github.io/authzen/authzen-obligations-standard-types-profile-1_0.html",
        note: "Draft 1, dated 6 October 2026. Defines the step-up, notification and session-termination obligations. Until 19 November 2026 these were in one document with the core, the Profile for Obligations.",
      },
      {
        kind: "source",
        name: "AuthZEN working group specifications",
        url: "https://openid.net/wg/authzen/specifications/",
      },
    ],
  },

  /* ───────────── Signals ───────────── */
  {
    id: "shared-signals",
    name: "Shared Signals Framework",
    ref: "OpenID SSF 1.0",
    body: "OpenID Foundation",
    related: [
      { entry: "caep", kind: "companion" },
      {
        name: "Risk Incident Sharing and Coordination (RISC) 1.0",
        url: "https://openid.net/specs/openid-risc-1_0-final.html",
        kind: "companion",
        note: "A final specification that defines event types for sharing risk incidents.",
      },
    ],
    topics: ["signals"],
    summary:
      "A framework for pushing or polling for security events over streams configured between cooperating services.",
    agents:
      "Carries events to participating receivers. Each receiver decides how to apply what it learns to the access it controls.",
    url: "https://openid.net/specs/openid-sharedsignals-framework-1_0-final.html",
  },
  {
    id: "caep",
    name: "Continuous Access Evaluation Profile",
    ref: "OpenID CAEP 1.0",
    body: "OpenID Foundation",
    related: [{ entry: "shared-signals", kind: "builds-on" }],
    topics: ["signals"],
    summary:
      "Defines event types for Shared Signals, including session revoked, credential change and device compliance change.",
    agents:
      "A participating service can use a Session Revoked event to close the local sessions that match its subject.",
    url: "https://openid.net/specs/openid-caep-1_0-final.html",
  },
  {
    id: "rfc8417",
    name: "Security Event Token",
    ref: "RFC 8417",
    body: "IETF",
    topics: ["signals"],
    summary:
      "A JWT that carries an issuer’s statements about a security event.",
    agents:
      "The envelope a Shared Signals receiver validates before using an event to change local access.",
    url: rfc(8417),
  },
  {
    id: "rfc9493",
    name: "Subject Identifiers for Security Event Tokens",
    ref: "RFC 9493",
    body: "IETF",
    topics: ["signals"],
    summary:
      "Defines structured formats for identifying subjects in security events, including opaque IDs and issuer-and-subject pairs.",
    agents:
      "Gives cooperating services a way to name the session or account a security event concerns.",
    url: rfc(9493),
  },
  {
    id: "rfc8935",
    name: "Push-Based Security Event Token Delivery",
    ref: "RFC 8935",
    body: "IETF",
    topics: ["signals"],
    summary:
      "Defines delivery of a Security Event Token by HTTP POST over TLS, with a response reporting acceptance or an error.",
    agents:
      "A service can acknowledge a revocation event before it applies the change to the API’s session state.",
    url: rfc(8935),
  },
  {
    id: "status-list",
    name: "Token Status List",
    ref: "RFC 10100",
    body: "IETF",
    topics: ["signals", "credentials"],
    summary:
      "A signed, compressed list of statuses, one for each token, published by or for the token’s issuer. A token names its place in a list, and whoever relies on it fetches the list to see whether the token is valid, revoked or suspended. Defined for JWT, SD-JWT, CWT and ISO mdoc, among others; the RFC names access tokens and verifiable credentials as uses.",
    agents:
      "Lets an API that checks self-contained tokens on its own learn that one has been revoked, without asking the issuer about each token. It learns only as fast as it fetches the list again, and a token past its expiry stays expired whatever the list says.",
    url: rfc(10100),
  },

  /* ───────────── Verifiable credentials ───────────── */
  {
    id: "rfc9901",
    name: "SD-JWT",
    ref: "RFC 9901",
    body: "IETF",
    related: [
      {
        name: "SD-JWT-based Verifiable Digital Credentials (SD-JWT VC)",
        url: draft("draft-ietf-oauth-sd-jwt-vc"),
        kind: "companion",
        note: "A draft, approved by the IESG on 1 December 2026 and in the RFC Editor queue. No RFC number yet.",
      },
    ],
    topics: ["credentials"],
    summary:
      "Selective Disclosure for JWTs: a signed credential whose holder can reveal only chosen claims, with key binding.",
    agents:
      "The format behind payment mandates and delegated credentials in agent commerce.",
    url: rfc(9901),
  },
  {
    id: "openid4vp",
    name: "OpenID for Verifiable Presentations",
    ref: "OpenID4VP 1.0",
    body: "OpenID Foundation",
    related: [
      {
        name: "OpenID for Verifiable Credential Issuance 1.0",
        url: "https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html",
        kind: "companion",
        note: "For issuance. Final in September 2025.",
      },
    ],
    topics: ["credentials"],
    summary: "A protocol for requesting and presenting verifiable credentials.",
    agents:
      "In AP2, how a mandate gets signed: the agent sends the request, and the holder of the user’s credential answers with the user-signed mandate.",
    url: "https://openid.net/specs/openid-4-verifiable-presentations-1_0.html",
  },
  {
    id: "vc-data-model",
    name: "Verifiable Credentials Data Model",
    ref: "W3C VC Data Model 2.0",
    body: "W3C",
    related: [
      {
        name: "Verifiable Credentials Data Model 2.1",
        url: "https://www.w3.org/TR/vc-data-model-2.1/",
        kind: "version",
        note: "W3C Working Draft, 13 December 2026.",
      },
      {
        name: "Decentralized Identifiers (DIDs) 1.1",
        url: "https://www.w3.org/TR/did-1.1/",
        kind: "companion",
        note: "W3C Candidate Recommendation Draft, 16 December 2026.",
      },
    ],
    topics: ["credentials"],
    summary:
      "A data model for cryptographically verifiable claims made by an issuer about a subject.",
    agents:
      "Underlies agent identity proposals that do not assume a shared identity provider.",
    url: "https://www.w3.org/TR/vc-data-model-2.0/",
  },

  /* ───────────── Commerce ───────────── */
  {
    id: "ap2",
    name: "Agent Payments Protocol (AP2)",
    ref: "AP2 v0.2",
    body: "FIDO Alliance",
    topics: ["commerce", "credentials"],
    summary:
      "Signed mandates express what a user has authorized an agent to buy. Checkout and payment mandates, each open (constraints for autonomous use) or closed (one purchase), as SD-JWTs.",
    agents:
      "The most detailed open attempt at verifiable user intent for agent purchases.",
    url: "https://ap2-protocol.org",
  },
  {
    id: "verifiable-intent",
    name: "Verifiable Intent",
    ref: "Verifiable Intent draft v0.1",
    body: "FIDO Alliance",
    topics: ["commerce", "credentials"],
    summary:
      "A layered SD-JWT delegation chain from credential provider to user to agent, with constraints on amount, payee and items.",
    agents:
      "A card network’s take on the same problem AP2 addresses, written to work with it: its documentation offers its credentials as one concrete format for AP2’s mandates.",
    url: "https://verifiableintent.dev",
  },
  {
    id: "acp-commerce",
    name: "Agentic Commerce Protocol",
    ref: "ACP 2026-04-17",
    body: "Vendor-led",
    topics: ["commerce"],
    summary:
      "A checkout protocol between agents and merchants. A delegated payment token lets the merchant’s processor charge within explicit allowance limits.",
    agents: "Payment delegation by scoped token instead of signed mandate.",
    url: "https://agenticcommerce.dev",
  },
  {
    id: "visa-tap",
    name: "Trusted Agent Protocol",
    ref: "Visa Trusted Agent Protocol",
    body: "Vendor-led",
    topics: ["commerce", "proof-of-possession"],
    summary:
      "Agents sign each request with HTTP Message Signatures, bound to the merchant and to whether they are browsing or paying.",
    agents: "Web Bot Auth extended with commerce context.",
    url: "https://github.com/visa/trusted-agent-protocol",
  },
  {
    id: "x402",
    name: "x402",
    ref: "x402 protocol version 2",
    body: "Linux Foundation",
    topics: ["commerce"],
    summary:
      "Revives HTTP status 402: a server states its price, and the client retries with a signed payment.",
    agents:
      "Payment as the credential. The core protocol has no identity layer; extensions add one, such as HTTP Message Signatures that identify the paying agent. Suited to pay-per-call access by autonomous agents.",
    url: "https://github.com/x402-foundation/x402",
  },

  /* ───────────── Guidance ───────────── */
  {
    id: "fapi-2",
    name: "FAPI 2.0 Security Profile",
    ref: "OpenID FAPI 2.0",
    body: "OpenID Foundation",
    topics: ["guidance", "core"],
    summary:
      "A high-security OAuth profile: pushed authorization requests, sender-constrained tokens, strong client authentication.",
    agents:
      "A ready-made answer to “what should a high-stakes agent integration require?”",
    url: "https://openid.net/specs/fapi-security-profile-2_0-final.html",
  },
  {
    id: "oidf-agentic-whitepaper",
    name: "Identity Management for Agentic AI",
    ref: "OpenID Foundation whitepaper",
    body: "OpenID Foundation",
    topics: ["guidance"],
    summary:
      "A survey of how current identity standards apply to agents and where they fall short.",
    agents:
      "A good map of the problem space from the people who maintain the standards.",
    url: "https://openid.net/wp-content/uploads/2025/10/Identity-Management-for-Agentic-AI.pdf",
  },
  {
    id: "nist-agent-identity",
    name: "Software and AI Agent Identity and Authorization",
    ref: "NIST NCCoE concept paper",
    body: "NIST",
    related: [
      {
        name: "SI Agent Standards Initiative",
        url: "https://www.nist.gov/super-intelligence/si-agent-standards-initiative",
        kind: "source",
        note: "The initiative’s page, under its current title.",
      },
    ],
    topics: ["guidance"],
    summary:
      "Proposes a demonstration project applying existing identity standards to enterprise agents.",
    agents:
      "Signals which standards a US government reference architecture is likely to draw on: MCP, OAuth, OpenID Connect, SPIFFE, SCIM.",
    url: "https://csrc.nist.gov/pubs/other/2026/02/05/accelerating-the-adoption-of-software-and-ai-agent/ipd",
  },
  {
    id: "owasp-agentic",
    name: "OWASP Top 10 for Agentic Applications",
    ref: "OWASP Agentic Top 10 (2026)",
    body: "OWASP",
    related: [
      {
        name: "OWASP MCP Top 10",
        url: "https://owasp.org/projects/mcp-top-10",
        kind: "source",
        note: "In beta.",
      },
    ],
    topics: ["guidance"],
    summary:
      "The ten most significant risks in agentic systems. Identity and privilege abuse is one of them.",
    agents: "A threat checklist to review any design on this site against.",
    url: "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/",
  },
  {
    id: "owasp-nhi",
    name: "OWASP Non-Human Identities Top 10",
    ref: "OWASP NHI Top 10 (2025)",
    body: "OWASP",
    topics: ["guidance", "workload"],
    summary:
      "The common failures with service accounts, keys and tokens: long-lived secrets, over-privilege, improper offboarding, reuse.",
    agents:
      "Every agent is a non-human identity. Most real incidents are on this list.",
    url: "https://owasp.org/projects/non-human-identities-top-10",
  },
  {
    id: "cosai-agentic-iam",
    name: "Agentic Identity and Access Management",
    ref: "CoSAI workstream 4 paper",
    body: "OASIS",
    related: [
      {
        name: "Agentic Identity and Access Management",
        url: "https://github.com/cosai-oasis/ws4-secure-design-agentic-systems/blob/main/whitepapers/agentic-identity-and-access-control.md",
        kind: "source",
        note: "The paper itself, with its approval date.",
      },
    ],
    topics: ["guidance"],
    summary:
      "Treats agents as a distinct identity class and recommends zero standing privilege and delegation tokens with explicit actor and subject.",
    agents:
      "Industry consensus guidance that lines up closely with the IETF agent architecture draft.",
    url: "https://github.com/cosai-oasis/ws4-secure-design-agentic-systems",
  },
];

/** Each entry with its status and its status line, as the log has them now. */
export const standards: Standard[] = entries.map((entry) => {
  const now = currentOf(history, entry.id);
  if (!now)
    throw new Error(
      `"${entry.id}" has no baseline in src/data/history/, so it has no status`,
    );
  const detail = statusLine(now, entry.detail);
  return { ...entry, status: now.status, ...(detail ? { detail } : {}) };
});

const byId = new Map(standards.map((s) => [s.id, s]));
if (byId.size !== standards.length) {
  const seen = new Set<string>();
  for (const s of standards) {
    if (seen.has(s.id)) throw new Error(`Duplicate standard id "${s.id}"`);
    seen.add(s.id);
  }
}

// A related document that is itself an entry is named by its id, and the build
// refuses one this file does not have.
for (const s of standards) {
  for (const r of s.related ?? []) {
    if ("entry" in r && !byId.has(r.entry)) {
      throw new Error(
        `Standard "${s.id}" lists an unknown related entry "${r.entry}"`,
      );
    }
  }
}

export function std(id: string): Standard {
  const s = byId.get(id);
  if (!s) throw new Error(`Unknown standard "${id}"`);
  return s;
}

export function hasStd(id: string): boolean {
  return byId.has(id);
}
