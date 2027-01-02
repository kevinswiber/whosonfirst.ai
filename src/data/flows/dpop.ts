import { current } from "../history/says.ts";
import type { Flow } from "../types";

export const dpop: Flow = {
  slug: "dpop",
  title: "Sender-constrained tokens (DPoP)",
  short: "DPoP",
  group: "cross-cutting",
  human: "any",
  maturity: "stable",
  tagline:
    "Bind a token to a key so that stealing the token is not enough to use it.",
  summary: `A bearer token works like cash: whoever holds it can spend it. That was an acceptable trade when tokens lived in a server’s memory. Agents put tokens in riskier places. They pass through tool calls, logs, traces, proxies and sometimes the model’s own context, and an agent that reads untrusted content can be talked into revealing what it holds.

Demonstrating Proof of Possession (DPoP) fixes the cash problem at the application layer. The agent generates a key pair, and the authorization server binds each token to the public key. Every request then carries a small signed proof made with the private key. A stolen token without the key is rejected.

[OAuth mutual TLS](/flows/oauth-mtls/) can bind a token to a client certificate. It fits where the client can present a certificate and both servers support the binding. DPoP carries its proof in HTTP, so the API can check it after a proxy terminates TLS if the API can verify the original request method and URL.`,
  fits: [
    "Any flow on this site that ends with an access token. DPoP is an add-on, not a grant type.",
    "Public clients (desktop, CLI, mobile) that cannot hold a client secret but can hold a key.",
    "Refresh tokens held by public clients, such as desktop and CLI agents. A confidential client’s refresh token is tied to its own credentials, not to the DPoP key.",
  ],
  watchOut: [
    "DPoP protects the token, not the key. If the private key sits in the same file as the token, the thief takes both. Use a platform keystore or non-exportable key where one exists.",
    "It does not stop a compromised agent from *using* its own key. It stops a token from being useful somewhere else.",
    "DPoP does not tell a server which software is calling. Any program can make a key pair, and RFC 9449 says DPoP “is not a client authentication method”. [Client attestation](#dpop-and-client-attestation) is one way to add that.",
    "Both the authorization server and the resource server must support it. A resource server that ignores the binding and accepts the token as a plain bearer token has gained nothing.",
    "Keep the signing operation away from the model, not only the key. An agent that can be talked into signing can make proofs in advance for someone else to use. A nonce from the server limits how far ahead a proof can be made.",
    "Proofs are tied to method and URL, and servers may require a nonce. Clock skew and proxies that rewrite URLs are the usual sources of trouble.",
  ],
  lesson: "limits",
  phases: [
    { title: "The agent creates a key and gets a token bound to it", from: 1 },
    {
      title: "The agent signs a new proof and sends it with the token",
      from: 4,
    },
    { title: "The API checks that the caller holds the key", from: 6, key: 6 },
  ],
  parts: {
    agent:
      "Generates a key pair, sends a signed proof with the token request, and signs a new proof before each API call, covering the method, the URL, the time and a hash of the token. Where the private key lives is yours to decide: a platform keystore or a non-exportable key where one exists, and not the same file as the token.",
    as: "Binds each token to the agent’s public key by putting the key’s thumbprint in the token, and answers with `token_type: DPoP` instead of `Bearer`. It must support DPoP, and so must the API.",
    api: "Verifies the proof on every request: its signature, that its key matches the thumbprint in the token, that the method and URL are this request’s, that it is recent and, where the API keeps track of `jti`, that it has not been seen before. It rejects a DPoP-bound token presented as `Bearer`. If the API is yours, so is this check: an API that ignores the binding has gained nothing.",
  },
  participants: [
    { id: "agent", label: "Agent", sub: "Holds private key", role: "agent" },
    { id: "as", label: "Authorization server", role: "authz" },
    { id: "api", label: "API", sub: "Resource server", role: "resource" },
  ],
  steps: [
    {
      from: "agent",
      kind: "self",
      label: "Generate a key pair",
      title: "The agent creates a key",
      body: `One key pair per agent instance, kept for the life of the session or longer. The private key should never be readable by the model or written to a log.`,
      gain: [["agent", "private key"]],
    },
    {
      from: "agent",
      to: "as",
      kind: "back",
      label: "Token request + DPoP proof",
      title: "The token request carries a proof",
      body: `Any grant type works. The extra piece is the \`DPoP\` header: a JWT that includes the public key and is signed with the private key. It names the HTTP method and URL it is for, and has a unique \`jti\`, which lets a server that keeps track refuse a second use.`,
      code: {
        lang: "http",
        text: `POST /token HTTP/1.1
Host: auth.example
Content-Type: application/x-www-form-urlencoded
DPoP: eyJ0eXAiOiJkcG9wK2p3dCIsImFsZyI6IkVTMjU2IiwiandrIjp7…

grant_type=authorization_code&code=…&code_verifier=…`,
      },
    },
    {
      from: "as",
      to: "agent",
      kind: "resp",
      label: "Token bound to key (cnf.jkt)",
      title: "The server binds the token to the key",
      body: `The access token contains a confirmation [claim](/glossary/#claim) with the thumbprint of the agent’s public key. The response says \`token_type: DPoP\` instead of \`Bearer\`.`,
      code: {
        lang: "json",
        text: `{
  "sub": "user:alice",
  "aud": "https://calendar.example/api",
  "exp": 1794269400,
  "cnf": {
    "jkt": "0ZcOCORZNYy-DWpqq30jZyJGHTN0d2HglBV3uiguA4I"
  }
}`,
      },
      gain: [["agent", "access token (bound to key)"]],
    },
    {
      from: "agent",
      kind: "self",
      label: "Sign a fresh proof",
      title: "A new proof for every request",
      body: `Before each API call the agent signs a new proof. It covers the method (\`htm\`), the URL (\`htu\`), the time, a fresh \`jti\`, and a hash of the access token (\`ath\`) so the proof cannot be paired with a different token.`,
      code: {
        lang: "json",
        text: `{
  "typ": "dpop+jwt", "alg": "ES256",
  "jwk": { "kty": "EC", "crv": "P-256", "x": "l8tFrhx-34tV3hRICRDY9zCkDlpBhF42UQUfWVAWBFs", "y": "9VE4jf_Ok_o64zbTTlcuNJajHmt6v9TDVrU0CdvGRDA" }
}
.
{
  "jti": "e1j3V_bKic8-LAEB",
  "htm": "GET",
  "htu": "https://calendar.example/api/events",
  "iat": 1794268830,
  "ath": "…"
}`,
      },
    },
    {
      from: "agent",
      to: "api",
      kind: "back",
      label: "Request + token + proof",
      title: "The agent sends token and proof together",
      body: `Note the \`DPoP\` authorization scheme. A resource server that supports both schemes must reject a DPoP-bound token presented as \`Bearer\`.`,
      code: {
        lang: "http",
        text: `GET /api/events HTTP/1.1
Host: calendar.example
Authorization: DPoP eyJhbGciOiJFUzI1NiIsInR5cCI6ImF0K2p3dCJ9…
DPoP: eyJ0eXAiOiJkcG9wK2p3dCIsImFsZyI6IkVTMjU2IiwiandrIjp7…`,
      },
    },
    {
      from: "api",
      kind: "self",
      label: "Match proof key to cnf.jkt",
      title: "The API checks that the caller holds the key",
      body: `It verifies the proof’s signature with the key inside it, checks that the key’s thumbprint equals \`cnf.jkt\` in the token, that method and URL match this request, that the proof is recent and, where the API keeps track, that \`jti\` has not been seen before.`,
    },
    {
      from: "api",
      to: "agent",
      kind: "resp",
      label: "200 OK",
      title: "The request succeeds",
      body: `An attacker who copied only the access token cannot use it at an API that enforces the binding: they cannot make a proof without the private key. A token and a proof copied together, which is what a log of request headers holds, can be replayed at the same method and URL until the proof ages out, unless the API remembers \`jti\` values. A nonce from the server shortens that time. It does not by itself stop a repeat inside it. The proof does not cover the query string or the body.`,
    },
  ],
  standards: [
    "rfc9449",
    "rfc8705",
    "rfc9700",
    "rfc7638",
    "mcp-dpop",
    "attestation-client-auth",
    "as-dpop-required",
    "rfc9728",
  ],
  roles: {
    rfc9449: "required", // the mechanism: every step
    rfc7638: "required", // the thumbprint in `cnf.jkt`, steps 3 and 6
    rfc8705: "optional", // mutual TLS, offered as the other way to bind a token to a key; no step uses it
    rfc9700: "background", // recommends sender-constrained tokens, by this or by mutual TLS; not named on this page
    "mcp-dpop": "background", // a draft profile of this flow for MCP, in the note; no step depends on it
    "attestation-client-auth": "optional", // an addition: the publisher’s backend vouches for the DPoP key, in the note; no step uses it
    "as-dpop-required": "optional", // an addition: the server says in its metadata that it requires DPoP, in the note; no step uses it
    rfc9728: "background", // where an API says it requires DPoP-bound tokens, in the same note; no step reads it
  },
  related: [
    "authorization-code-pkce",
    "oauth-mtls",
    "client-attestation",
    "spiffe-workload-identity",
    "wimse-workload-tokens",
    "credential-broker",
  ],
  notes: [
    {
      title: "DPoP, mutual TLS, or message signatures",
      body: `All three prove that the caller holds a key. With [OAuth mutual TLS](/flows/oauth-mtls/), the TLS endpoint verifies the client’s proof and the API checks the certificate against the token. A TLS-terminating proxy needs to enforce the binding or pass trusted certificate information to the API. With **DPoP**, the API verifies a signed proof carried in HTTP. **HTTP Message Signatures** (RFC 9421) sign chosen parts of the request itself, and cover the body when a digest of it is one of them. They are the basis for newer work such as [Web Bot Auth](/flows/web-bot-auth/), the WIMSE HTTP signature profile and [AAuth](/flows/aauth/). WIMSE’s other application-layer proof, the [workload proof token](/flows/wimse-workload-tokens/), is inspired by DPoP. For the first two, [DPoP or OAuth mTLS?](/compare/dpop-vs-oauth-mtls/) asks the same questions of each.`,
    },
    {
      title: "DPoP and client attestation",
      body: `A DPoP proof shows that the caller holds a key. It does not show which software the caller is. [Attestation-Based Client Authentication](/standards/#attestation-client-auth), a draft of the OAuth working group, adds that. The agent’s publisher runs a backend that signs a statement vouching for one instance of the agent and its public key. The instance sends that statement to the authorization server and proves that it holds the private key.

A DPoP proof can be that proof. One key then does both jobs, and the token is bound to a key the publisher’s backend vouched for. An authorization server advertises support in its metadata, as the client authentication method \`attest_jwt_client_auth_dpop\`. The draft names the cost: client authentication and token binding share a key, which may not suit every deployment.

The draft does not say how the backend checks an instance before it vouches for it, or how an authorization server comes to trust the backend. [Client attestation](/flows/client-attestation/) draws this arrangement step by step. This note follows ${current("attestation-client-auth")}. No step on this page depends on the draft.`,
    },
    {
      title: "How a client learns that DPoP is required",
      body: `An authorization server can list the algorithms it accepts for proofs in its metadata, as \`dpop_signing_alg_values_supported\`. That says it supports DPoP. It does not say it requires it. An API can say so for itself: \`dpop_bound_access_tokens_required\` in its [protected resource metadata](/standards/#rfc9728) means that it accepts only DPoP-bound tokens.

[Authorization Server Metadata for Requiring DPoP](/standards/#as-dpop-required), a draft of the OAuth working group, gives the authorization server a field of the same name. A server that sets it to \`true\` issues only DPoP-bound tokens and rejects a token request that has no proof. It rejects a pushed authorization request that is not bound to a DPoP key too. Without the field, a client finds out by being refused, and RFC 9449 defines no specific error for a proof that is missing. The draft says a client that does not support DPoP should not start with such a server, so the user is not asked to approve something that cannot finish.

The field informs the client and protects nothing by itself. The server still has to refuse, and the API still has to check the binding, as step 6 does. This note follows ${current("as-dpop-required")}. No step on this page depends on the draft.`,
    },
    {
      title: "DPoP in MCP",
      body: `[MCP’s authorization](/flows/mcp-authorization/) sends a bearer token with every request. A profile that adds DPoP to MCP as an optional extension, [SEP-1932](/standards/#mcp-dpop), is a draft, and in no released revision of MCP. Since 1 December 2026 MCP’s authorization extensions repository carries it as an experimental extension, which may change or be withdrawn without notice. It uses RFC 9449 unchanged. A client gets its tokens with a proof and retries when a server asks for a nonce, and an MCP server refuses a proof whose \`iat\` is more than five minutes from its own clock. The MCP TypeScript SDK’s client already sends proofs. Its server package lists no checking of them, so an MCP server that accepts DPoP tokens checks them itself, as step 6 does.`,
    },
  ],
};
