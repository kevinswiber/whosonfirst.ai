import { current, currentDate } from "../history/says.ts";
import type { Flow } from "../types";

export const clientAttestation: Flow = {
  slug: "client-attestation",
  title: "Client attestation",
  searchTitle:
    "Client attestation: OAuth Attestation-Based Client Authentication",
  short: "Client attestation",
  group: "cross-cutting",
  human: "any",
  maturity: "emerging",
  tagline:
    "The agent’s publisher vouches for each installed copy and its key, so a server has more to go on than a client ID anyone can copy.",
  summary: `An agent installed on someone’s machine cannot keep a secret, so it has nothing that proves which application it is. Its client ID is public, and any program can present the same one. A key the program makes for itself, as [DPoP](/flows/dpop/) uses, shows only that the caller holds that key.

Client attestation moves the proof to a place that can keep a key: a backend the agent’s publisher runs. The agent makes a key pair and asks the backend to vouch for it. The backend answers with a signed statement, the client attestation, that names the client and the agent’s public key. The agent sends the attestation to the authorization server and proves that it holds the private key.

That is client authentication. The draft counts a client that uses it as a confidential client, though no copy ships with a shared secret: each copy authenticates with a key of its own and the backend’s statement about it. The client’s registration names this method, where an installed agent’s would otherwise say that it does not authenticate ([how the client is registered](#how-the-client-is-registered)).

This page draws the arrangement that fits beside DPoP. The proof is a DPoP proof. When the server answers with a DPoP-bound token, the key the backend vouched for is also the key the token is bound to. A server may answer with a bearer token instead, so the agent checks ([step 7](#step-7)).

The specification is a draft of the IETF OAuth working group. It does not say how the backend decides that a copy is genuine. That is left to the publisher, and an attestation says no more than the backend checked.`,
  fits: [
    "Agents that run on other people’s machines and whose publisher runs a backend: desktop apps, IDE extensions, CLIs and mobile apps.",
    "Clients that already use DPoP. The same key and the same proof serve both.",
    "Refresh tokens. The draft requires the server to bind one to the installed copy that authenticated, not only to the client.",
  ],
  watchOut: [
    "The attestation says only what the backend checked. The draft does not say what evidence a copy gives its backend, or how the backend weighs it.",
    "The authorization server has to know the backend and trust it. How it gets the backend’s key, and decides to believe it, is also outside the draft ([what the draft leaves open](#what-the-draft-leaves-open)).",
    "The token is bound to the key only if the response says so. A server can accept the attestation and the proof and still issue a bearer token, so the agent checks `token_type` before it uses the token ([step 7](#step-7)).",
    "A phone’s platform can vouch for an app, and that is the draft’s example. A desktop may have nothing like it ([on a desktop](#on-a-desktop)).",
    "An attestation is reused until it expires, with a new proof each time. Its lifetime is how long the backend’s answer stands, so choose it with that in mind.",
    "A key is for one authorization server. Servers that see the same key can tell that the same user is behind it, so the draft recommends a separate key and a separate attestation for each. It has no way to rotate a key: a new key needs a new attestation.",
    "It is a working group draft and still changing. Revision 12 made the attestation’s `iat` claim required and changed the syntax of its header fields.",
    "This key is the agent’s DPoP key, so what the [DPoP page](/flows/dpop/) says about keeping the key and the signing away from the model applies here too.",
  ],
  lesson: "getting-a-token",
  like: {
    flow: "dpop",
    except:
      "the agent’s publisher first vouches for the key. The agent sends that statement with its token request, so the server knows whose software holds the key the token is bound to.",
  },
  credentials: {
    title: "What the agent holds",
    intro:
      "The agent makes one key pair for this authorization server and keeps the private key. Everything else it holds here is tied to that key.",
    items: [
      {
        name: "Client attestation",
        type: "Signed JWT",
        issuer: "Publisher’s backend",
        recipient: "Authorization server",
        meaning:
          "The publisher’s backend vouches for this installed copy of the client.",
        binding: "It names the agent’s public key.",
      },
      {
        name: "DPoP proof",
        type: "Signed JWT, new for each request",
        issuer: "The agent",
        recipient: "Authorization server, then the API",
        meaning: "The sender holds the private key.",
        binding: "Signed with the key the attestation names.",
      },
      {
        name: "Access token",
        type: "OAuth access token",
        issuer: "Authorization server",
        recipient: "API",
        meaning: "What the user approved for this client.",
        binding: "Bound to the same key, if the server issued a DPoP token.",
      },
      {
        name: "Refresh token",
        type: "OAuth refresh token, if one is issued",
        issuer: "Authorization server",
        recipient: "Authorization server",
        meaning: "Lets the agent get a new access token without the user.",
        binding:
          "Bound to the same key. The agent sends an attestation again when it refreshes.",
      },
    ],
  },
  phases: [
    {
      title:
        "The agent makes a key, and its publisher’s backend vouches for it",
      from: 1,
    },
    {
      title:
        "The agent sends the attestation and a proof with its token request",
      from: 5,
    },
    { title: "The agent calls the API with the bound token", from: 8 },
  ],
  parts: {
    attester:
      "Decides whether a copy that asks is genuine, on evidence of its own choosing, and signs an attestation that names the client and the copy’s public key. If you publish the agent, this backend is yours to build, and so is the check: the draft does not supply one.",
    agent:
      "Makes a key pair for this authorization server and keeps the private key where the platform can protect it. Asks the backend for an attestation and sends it with a DPoP proof on the token request. Checks that the token it gets back is bound to the key, and signs a new proof for every API call.",
    as: "Knows which backends it trusts and has their keys. Checks the attestation, checks that the proof was made with the key the attestation names, and binds the tokens it issues to that key. It must support the draft, and know the client as one that authenticates this way.",
    api: "Checks the DPoP proof against the token, as the [DPoP page](/flows/dpop/) describes, so it must support DPoP. In this arrangement it does not see the attestation.",
  },
  participants: [
    {
      id: "attester",
      label: "Publisher’s backend",
      sub: "Client attester",
      role: "infra",
    },
    { id: "agent", label: "Agent", sub: "One installed copy", role: "agent" },
    { id: "as", label: "Authorization server", role: "authz" },
    { id: "api", label: "API", sub: "Resource server", role: "resource" },
  ],
  illustrated: {
    steps:
      "The diagram draws the draft’s DPoP combined mode: the proof sent with the attestation is a DPoP proof, and one key serves both. In the draft’s other arrangement the agent sends a proof of the draft’s own, and DPoP is separate or not used.",
    preconditions: [
      "The agent’s publisher runs a backend. The authorization server already trusts it and has its public key. The draft does not say how either is arranged.",
      "The authorization server supports attestation with a DPoP proof, and lists `attest_jwt_client_auth_dpop` among the client authentication methods in its metadata.",
      "The client is registered to authenticate this way: its metadata names `attest_jwt_client_auth_dpop` as its token endpoint authentication method, and not `none` ([how the client is registered](#how-the-client-is-registered)).",
      "The API accepts DPoP-bound tokens and checks the proof on each request.",
      "The user has signed in and approved, with [authorization code and PKCE](/flows/authorization-code-pkce/), and the agent holds an authorization code.",
    ],
    examples:
      "HTTP listings are shortened. The attestation’s decoded claims are illustrative.",
    references:
      "The diagram uses a DPoP proof as the attestation’s proof of possession, so RFC 9449 is required here. With the draft’s own proof it would not be. The example’s client ID is the address of a Client ID Metadata Document, and the page gives that draft’s rule for a client registered as `none`, so it is required here too. A client registered another way would not need it.",
  },
  steps: [
    {
      from: "agent",
      kind: "self",
      label: "Generate a key pair",
      title: "The agent creates a key",
      body: `Each installed copy makes its own key pair and keeps the private key, in a platform keystore where one exists. The draft calls it the client instance key. In this arrangement it is also the agent’s DPoP key.

The key is for this authorization server. The draft recommends a different key and a different attestation for each server an agent uses, because servers that see the same key can tell that the same user is behind it.`,
      gain: [["agent", "private key"]],
    },
    {
      from: "agent",
      to: "attester",
      kind: "back",
      label: "Public key + evidence",
      title: "The agent asks its publisher’s backend to vouch for it",
      body: `The agent sends its public key, with whatever the backend asks for as evidence that this copy is genuine. The draft says what such evidence could be about: the software, the integrity of the operating system, the hardware. What it is and how it is sent are outside the draft, so this request is the publisher’s own design.`,
    },
    {
      from: "attester",
      kind: "self",
      label: "Check the copy and its key",
      title: "The backend decides whether to vouch",
      body: `The backend authenticates the copy, checks that it holds the private key for the public key it sent, and weighs the evidence by its own policy. The attestation says no more than this check found.`,
    },
    {
      from: "attester",
      to: "agent",
      kind: "resp",
      label: "Client attestation (JWT)",
      title: "The backend returns a client attestation",
      body: `A JWT that the backend signs. Its subject is the client ID, and its \`cnf\` claim holds the agent’s public key, which ties the attestation to this copy. It has an expiry, and the agent can present it in many requests until then.`,
      code: {
        lang: "json",
        text: `{
  "typ": "oauth-client-attestation+jwt", "alg": "ES256", "kid": "11"
}
.
{
  "sub": "https://app.example.com/oauth/client.json",
  "iat": 1794268800,
  "exp": 1794355200,
  "cnf": {
    "jwk": { "kty": "EC", "crv": "P-256", "x": "l8tFrhx-34tV3hRICRDY9zCkDlpBhF42UQUfWVAWBFs", "y": "9VE4jf_Ok_o64zbTTlcuNJajHmt6v9TDVrU0CdvGRDA" }
  }
}`,
      },
      gain: [["agent", "client attestation"]],
    },
    {
      from: "agent",
      to: "as",
      kind: "back",
      label: "Attestation + DPoP proof",
      title: "The token request carries the attestation and a proof",
      body: `The agent trades its authorization code as the [PKCE page](/flows/authorization-code-pkce/) shows: the code, the same \`redirect_uri\` it sent when it asked for the code, and its \`code_verifier\`. It sends no \`client_id\` here: the client authenticates with the attestation, and the attestation’s subject is the client ID.

It adds two headers. \`OAuth-Client-Attestation\` carries the attestation. \`DPoP\` carries a proof signed with the same key, made as the [DPoP page](/flows/dpop/) describes. The draft’s own proof header, \`OAuth-Client-Attestation-PoP\`, is not sent. An attestation and a DPoP proof without that header are what tell the server which arrangement this is.`,
      code: {
        lang: "http",
        text: `POST /token HTTP/1.1
Host: auth.example
Content-Type: application/x-www-form-urlencoded
OAuth-Client-Attestation: eyJ0eXAiOiJvYXV0aC1jbGllbnQtYXR0ZXN0YXRpb24rand0Iiw…
DPoP: eyJ0eXAiOiJkcG9wK2p3dCIsImFsZyI6IkVTMjU2IiwiandrIjp7…

grant_type=authorization_code
&code=SplxlOBeZQQYbYS6WxSbIA
&redirect_uri=http://127.0.0.1:52100/callback
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
      },
    },
    {
      from: "as",
      kind: "self",
      label: "Check attestation and proof",
      title: "The authorization server checks both",
      body: `It checks the code, the \`redirect_uri\` and the \`code_verifier\` as it would for any client. It checks the attestation: signed by a backend it knows and trusts, not expired, recent enough by its own policy, and with a subject that matches the client ID if the request gives one. It checks the DPoP proof as RFC 9449 says. Then it checks that the key in the proof is the key in the attestation’s \`cnf\` claim.

The draft adds error codes for these checks: \`use_fresh_attestation\` for an attestation that is too old, and \`invalid_client_attestation\` for one that cannot be verified or whose key is not the proof’s.`,
    },
    {
      from: "as",
      to: "agent",
      kind: "resp",
      label: "Token bound to the key",
      title: "The server issues a token, and the agent checks its type",
      body: `The response says \`token_type: DPoP\`, and the access token is bound to the key as the [DPoP page](/flows/dpop/) shows. What is new is what the server knows about that key: the publisher’s backend vouched for the copy that holds it.

The agent reads \`token_type\` before it uses the token. A server can accept the attestation and the proof and still answer \`Bearer\`, with a token that is not bound to any key. RFC 9449 has a client that depends on the binding discard that response.

If the server also issues a refresh token, the draft requires it to be bound to this key, and the agent has to present an attestation again when it refreshes.`,
      code: {
        lang: "json",
        text: `{
  "access_token": "eyJhbGciOiJFUzI1NiIsInR5cCI6ImF0K2p3dCJ9…",
  "token_type": "DPoP",
  "expires_in": 600
}`,
      },
      gain: [["agent", "access token (bound to key)"]],
    },
    {
      from: "agent",
      to: "api",
      kind: "back",
      label: "Request + token + proof",
      title: "The agent calls the API as it does with DPoP",
      body: `The token, and a new proof for this request signed with the same key. The attestation is not sent here.`,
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
      to: "agent",
      kind: "resp",
      label: "200 OK",
      title: "The API checks the binding and answers",
      body: `The API checks the proof against the token, as the [DPoP page](/flows/dpop/) describes. It learns nothing more about the software: the attestation went to the authorization server. The draft also lets an API ask for the attestation itself, with a proof made for the API. This page does not draw that.`,
    },
  ],
  standards: [
    "attestation-client-auth",
    "rfc9449",
    "rfc6749",
    "rfc7636",
    "cimd",
    "rfc8414",
    "client-attesters",
    "mcp-authorization",
    "mcp-dpop",
  ],
  roles: {
    "attestation-client-auth": "required", // the mechanism: steps 2 to 7
    rfc9449: "required", // the proof of possession drawn, steps 5 to 9, and the token binding
    rfc6749: "required", // the token request the attestation authenticates, step 5
    rfc7636: "required", // the `code_verifier` in that request, steps 5 and 6
    cimd: "required", // the example’s client ID, step 4, and its rule for a client registered as `none`, in a note
    rfc8414: "optional", // where a server lists the methods it supports; in the preconditions and a note
    "client-attesters": "optional", // an addition: a client names its backends, in a note; no step uses it
    "mcp-authorization": "background", // MCP lets a server require attestation and names no mechanism, in a note
    "mcp-dpop": "background", // what an MCP server needs before it takes the request in step 8, in the same note
  },
  related: [
    "dpop",
    "authorization-code-pkce",
    "mcp-authorization",
    "oauth-mtls",
  ],
  notes: [
    {
      title: "What the draft leaves open",
      body: `Two things decide what an attestation is worth, and the draft settles neither.

The first is the evidence: what a copy shows its backend, and how the backend weighs it.

The second is trust: how an authorization server comes to know a backend and get its key. The draft lists ways to find the key, such as a certificate chain in the attestation’s header or a key set named in the client’s metadata, and leaves the choice to whoever builds on it. An individual draft, [Client Attester Endorsement](/standards/#client-attesters), has the client name its backends in its own metadata, which can be a [Client ID Metadata Document](/standards/#cimd). It is not adopted, and the authorization server still decides whom to trust.`,
    },
    {
      title: "How the client is registered",
      body: `A client’s metadata says how it authenticates at the token endpoint. The draft has a client that authenticates with an attestation name the method there: \`"token_endpoint_auth_method": "attest_jwt_client_auth_dpop"\` for the arrangement drawn.

In the example the client ID is the address of a [Client ID Metadata Document](/standards/#cimd), so that document is the registration. One that says \`none\`, as the document on the [MCP page](/flows/mcp-authorization/) does, describes a client that does not authenticate. The metadata document draft requires a server that reads \`none\`, or finds no method named, to refuse a token request that carries client authentication, with \`invalid_client\`. That holds even where the server supports attestation.

That draft would rather a client list its methods, as \`"token_endpoint_auth_methods_supported": ["attest_jwt_client_auth_dpop"]\`, and lets a server read the single property only when the list is absent. A document can carry both.`,
    },
    {
      title: "On a desktop",
      body: `The draft’s example is a mobile app, which a phone’s platform can vouch for. [The proposal that brought metadata documents into MCP](https://modelcontextprotocol.io/seps/991-enable-url-based-client-registration-using-oauth-c) says such platform checks “could address this, but they’re not universally available.” Apple’s service for it, App Attest, [is not supported](https://developer.apple.com/documentation/devicecheck/dcappattestservice/issupported) in an app running on a Mac.

Without a platform check, the proposal’s fallback is a backend that signs short-lived JWTs once the user has signed in to the publisher’s own service. It says this raises the cost of the attack and does not end it, because an attacker can still pass requests through the real backend to be signed.

Those JWTs are not this draft’s attestation. The client presents one as \`private_key_jwt\`, another way to authenticate, and step 5 cannot use it. A backend for this flow signs an attestation that names the copy’s key instead. What it checks first is the publisher’s to decide ([what the draft leaves open](#what-the-draft-leaves-open)). [Desktop, IDE, CLI and CI agents](/deployments/local/) has what else such an agent can do.`,
    },
    {
      title: "Client attestation in MCP",
      body: `[MCP’s authorization](/flows/mcp-authorization/) lets a client identify itself by a URL. The specification says this cannot, by itself, stop another program from posing as a client that redirects to localhost. It lets an authorization server require [“additional attestation mechanisms”](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations#localhost-redirect-uri-risks), and names none. This draft is one such mechanism.

That covers steps 1 to 7, which the MCP server takes no part in. Step 8 asks more of it. MCP sends its token as [\`Authorization: Bearer\`](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#token-requirements), so the request drawn needs an MCP server that accepts DPoP. That is [SEP-1932](/standards/#mcp-dpop), an experimental extension and in no released revision of MCP ([DPoP in MCP](/flows/dpop/#dpop-in-mcp)).

The draft’s [other arrangement](#the-other-arrangement) does not need DPoP. The attestation still authenticates the client, and the token can be the bearer token MCP expects.`,
    },
    {
      title: "The other arrangement",
      body: `With the draft’s own proof, the agent sends a second JWT in \`OAuth-Client-Attestation-PoP\`. It is made for one audience, and carries a challenge if the server gave one. An authorization server advertises that arrangement as \`attest_jwt_client_auth\`. DPoP can still be used beside it, and the DPoP key then need not be the key the attestation names.

In the arrangement drawn, the draft’s challenge is not used. A server that wants a fresh proof asks for a nonce as DPoP does.`,
    },
    {
      title: "Status",
      body: `This page follows ${current("attestation-client-auth")}, dated ${currentDate("attestation-client-auth")}. It is an Internet-Draft of the IETF OAuth working group and not an RFC, and it can still change incompatibly. [Its tracker entry](/standards/#attestation-client-auth) says where it stands.`,
    },
  ],
};
