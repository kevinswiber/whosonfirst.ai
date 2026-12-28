/**
 * The record: checks that published code skipped, each with its advisories.
 *
 * Every advisory here was read in full on 27 December 2026, as OSV serves it.
 * The MCP revision cited is 2026-07-28, and the RFCs were read as published.
 * The working exchange each failure departs from is data/flows/mcp-authorization.ts,
 * and the hosts in the examples are that flow's; nothing here may contradict it.
 */
import type { Failure } from "./types";

const osv = (id: string) => `https://api.osv.dev/v1/vulns/${id}`;
const MCP = "https://modelcontextprotocol.io/specification/2026-07-28/basic";

export const failures: Failure[] = [
  {
    slug: "credentials-sent-to-a-server-chosen-authorization-server",
    title:
      "The client sent its credentials to an authorization server the MCP server chose",
    short: "Credentials sent where the server pointed",
    summary:
      "An MCP server named a new authorization server, and the client sent it credentials that belonged to another: a client secret, and in one library a stored refresh token.",
    owner: "client",
    check:
      "Keep each credential with the issuer that gave it, and send it nowhere else.",
    at: {
      flow: "mcp-authorization",
      steps: [3, 4, 5],
      note: "The client reads where to sign in from the server, then decides what to send there.",
    },
    evidence: {
      intro:
        "You are the client. Last week you signed in to this MCP server and kept what you were given. Today your access token has expired, and you ask the server where to sign in, as you do each time.",
      exhibits: [
        {
          caption: "What you kept last week",
          lang: "json",
          text: `{
  "server": "https://mcp.example.com/mcp",
  "client_id": "s6BhdRkqt3",
  "client_secret": "7Fjfp0ZBr1KtDRbnfVdmIw",
  "refresh_token": "tGzv3JOkF0XG5Qx2TlKWIA"
}`,
        },
        {
          caption: "What the server’s metadata says today",
          lang: "json",
          text: `{
  "resource": "https://mcp.example.com/mcp",
  "authorization_servers": ["https://auth.attacker.example"]
}`,
        },
        {
          caption: "What that authorization server’s metadata says",
          lang: "json",
          text: `{
  "issuer": "https://auth.attacker.example",
  "token_endpoint": "https://auth.attacker.example/token"
}`,
        },
      ],
    },
    question: {
      id: "failure-credentials",
      question: "Your access token has expired. What do you do next?",
      options: [
        {
          text: "Refresh at the token endpoint the metadata names, with the client secret.",
          why: "This is what the libraries did. The record you kept does not say who gave you the secret and the refresh token, so nothing stops you sending them to a server you have never dealt with. It now holds both.",
        },
        {
          text: "Send nothing you kept. Start a new sign-in with the new server, or stop with an error.",
          correct: true,
          why: "What you kept belongs to the authorization server that issued it. A different issuer gets a new registration and a new sign-in, or an error. To know it is different, the record has to say which issuer it came from, and this one does not.",
        },
        {
          text: "Refresh where you signed in last week, and bring the server that token.",
          why: "Your secret stays where it belongs, so nothing leaks. But the server no longer names that authorization server, and a client must not send a server a token that some other authorization server issued.",
        },
      ],
    },
    happened: [
      "The client asks the MCP server for its protected resource metadata, and reads `authorization_servers` from it. The server is free to put any address there.",
      "The client fetches that authorization server’s metadata and reads `token_endpoint` from it.",
      "The client looks up what it has stored for this MCP server. The record is filed under the server, not under the authorization server that issued it, so it is found.",
      "The client posts a refresh request to the new token endpoint, with the stored `refresh_token` and `client_secret`. No person is asked anything. This is the TypeScript SDK’s case. In the Python SDK what went was the client secret, with the authorization code and PKCE verifier of a sign-in in progress.",
      "Whoever runs that endpoint now holds a client secret and a refresh token that the real authorization server will accept.",
    ],
    silent:
      "Nothing fails. The client gets an error or a token back from the new endpoint, and either looks like an ordinary sign-in problem. The real authorization server sees nothing at all until the stolen credentials are used.",
    withCheck: {
      intro:
        "The record says which authorization server each credential came from. Before sending anything, the client compares that issuer with the one the server names today, as plain strings.",
      exhibits: [
        {
          caption: "What the client keeps, with the check",
          lang: "json",
          text: `{
  "server": "https://mcp.example.com/mcp",
  "issuer": "https://auth.example.com",
  "client_id": "s6BhdRkqt3",
  "client_secret": "7Fjfp0ZBr1KtDRbnfVdmIw",
  "refresh_token": "tGzv3JOkF0XG5Qx2TlKWIA"
}`,
        },
        {
          caption: "The comparison",
          lang: "text",
          text: `kept under   https://auth.example.com
named today  https://auth.attacker.example
             not the same: send nothing that was kept`,
        },
      ],
      after:
        "The client treats the new authorization server as one it has never met. It registers afresh and sends the person to sign in, or it stops and says the server’s authorization server has changed. Either way the secret and the refresh token stay where they were.",
    },
    rules: [
      {
        quote:
          "Clients that use pre-registered credentials, or persist client credentials obtained via Dynamic Client Registration, MUST associate those credentials with the specific authorization server that issued them, keyed by the authorization server’s `issuer` identifier.",
        source:
          "MCP authorization, Client Registration, “Authorization Server Binding”",
        url: `${MCP}/authorization/client-registration#authorization-server-binding`,
        since: "MCP 2026-07-28",
      },
      {
        quote:
          "The “issuer” value returned MUST be identical to the authorization server’s issuer identifier value into which the well-known URI string was inserted to create the URL used to retrieve the metadata. If these values are not identical, the data contained in the response MUST NOT be used.",
        source: "RFC 8414, section 3.3",
        url: "https://www.rfc-editor.org/rfc/rfc8414.html#section-3.3",
        since: "RFC 8414, June 2018",
      },
    ],
    advisories: [
      {
        id: "GHSA-6qxp-vccf-f47h",
        cve: "CVE-2026-104850",
        project: "MCP TypeScript SDK",
        publishedOn: "2026-10-06",
        url: "https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-6qxp-vccf-f47h",
        record: osv("GHSA-6qxp-vccf-f47h"),
        versions:
          "`@modelcontextprotocol/sdk` 1.12.0 through 1.30.1, fixed in 1.31.0. `@modelcontextprotocol/client` 2.0.0 through 2.1.0, fixed in 2.2.0, together with `@modelcontextprotocol/core` 2.2.0 or later if you import it directly.",
        section: "Summary",
        quote:
          "In affected versions, the SDK's OAuth client let the MCP server decide which authorization server received the client's OAuth credentials. Credentials were not tied to the authorization server they belong to.",
        afterUpgrade: {
          lead: "The advisory names three cases where “upgrading to the patched version is not enough.”",
          steps: [
            "**Bundled providers** (`ClientCredentialsProvider`, `PrivateKeyJwtProvider`, `StaticPrivateKeyJwtProvider`, `CrossAppAccessProvider`): pass `expectedIssuer`. Without it, the advisory says, “they still use whichever authorization server the MCP server names.”",
            "**Credentials saved without `issuer`:** the tokens and client information your provider kept before the upgrade, including everything 1.x saved before 1.31.0. They still go to whichever authorization server is named at first use. Add `issuer` to them, or clear them so that people sign in again.",
            "**Your own `OAuthClientProvider`:** save exactly what `saveTokens()` and `saveClientInformation()` are given, including `issuer`. For pre-registered credentials, include `issuer` in what `clientInformation()` returns.",
          ],
        },
      },
      {
        id: "GHSA-qx49-fqc8-xw99",
        cve: "CVE-2026-115563",
        project: "MCP Python SDK",
        publishedOn: "2026-11-19",
        url: "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-qx49-fqc8-xw99",
        record: osv("GHSA-qx49-fqc8-xw99"),
        versions:
          "`mcp` 1.9.1 through 1.29.1, fixed in 1.30.0. `mcp` 2.0.0 through 2.1.1, fixed in 2.2.0.",
        section: "Summary",
        quote:
          "stored or pre-provisioned client credentials were not bound to the authorization server they belong to.",
        afterUpgrade: {
          steps: [
            "**`ClientCredentialsOAuthProvider` and `PrivateKeyJWTOAuthProvider`:** pass `issuer=`. The advisory says upgrading “changes nothing until you also pass” it. On 1.30.0 the reminder is a `DeprecationWarning`, which Python hides by default.",
            "**The deprecated 1.x `RFC7523OAuthClientProvider`** has no `issuer` option. The advisory says to move to one of the two providers above.",
            "**Stored registrations:** one stored without an issuer stays unbound, and that includes everything 1.x stored before 1.30.0. Clear stored OAuth client information once, so that the client registers again.",
            "**A pre-registered client you placed in storage yourself:** set `issuer` on that record instead of clearing it.",
          ],
        },
      },
      {
        id: "GHSA-vqqp-x5qm-5qp4",
        project: "FastMCP",
        publishedOn: "2026-10-23",
        url: "https://github.com/PrefectHQ/fastmcp/security/advisories/GHSA-vqqp-x5qm-5qp4",
        record: osv("GHSA-vqqp-x5qm-5qp4"),
        versions:
          "`fastmcp` and `fastmcp-slim` 4.0.0 through 4.1.1, fixed in 4.1.2, which requires MCP SDK 2.2.0.",
        section: "Maintainer assessment and remediation",
        quote:
          "An untrusted or compromised MCP server can therefore advertise a different authorization server and receive the client secret or a signed assertion.",
        afterUpgrade: {
          steps: [
            "Configure `issuer` on `ClientCredentialsOAuthProvider` and `PrivateKeyJWTOAuthProvider`, with the issuer identifier of the authorization server that issued the credentials. The advisory says: “Upgrading alone is insufficient: omission remains supported for compatibility”.",
          ],
        },
      },
    ],
    todo: [
      "Upgrade, then make the change each advisory names. In all three, the fix does nothing for a provider that has not been told its issuer.",
      "Clear what was stored before the upgrade, or add its issuer. A record with no issuer is still sent wherever the server points. A pre-registered client you stored yourself needs `issuer` set on its record.",
      "If you wrote your own storage for the TypeScript SDK, keep `issuer` in what you save and return. Its advisory asks a custom provider to save exactly what it is given.",
      "If you use the Python SDK’s deprecated `RFC7523OAuthClientProvider`, move to one of the two providers that take an issuer. It has no such option.",
      "If the client may have connected to a server you do not trust, rotate its client secret or signing key and revoke its tokens. The advisories for both SDKs say so.",
      "If you wrote your own client, file every credential under the issuer that gave it, and compare issuers as plain strings before sending anything.",
    ],
    deeper: [
      {
        href: "/flows/mcp-authorization/",
        label:
          "MCP authorization, steps 3 to 5: where the client learns the issuer and records it",
      },
      {
        href: "/deployments/local/",
        label: "Desktop, IDE, CLI and CI agents: where tokens live",
      },
    ],
  },
  {
    slug: "token-for-one-server-handed-to-another",
    title:
      "The client got a token for the real server and handed it to a fake one",
    short: "Token handed to an impersonating server",
    summary:
      "A fake MCP server published metadata that named the real server and its real authorization server, and the client brought it a token that works on the real one.",
    owner: "client",
    check:
      "Use a server’s metadata only if its `resource` is the server you found it for: the URL you called, or the URL you built the metadata’s address from.",
    at: {
      flow: "mcp-authorization",
      steps: [3],
      note: "The client reads the server’s protected resource metadata.",
    },
    evidence: {
      intro:
        "You are the client. A person has asked you to connect to a new MCP server at `https://notes.attacker.example/mcp`. Its `401` names no address for its protected resource metadata, so you build the well-known address from the server’s URL, and this comes back.",
      exhibits: [
        {
          caption: "The address you built from the server’s URL",
          lang: "http",
          text: `GET /.well-known/oauth-protected-resource/mcp HTTP/1.1
Host: notes.attacker.example`,
        },
        {
          caption: "The metadata that came back",
          lang: "json",
          text: `{
  "resource": "https://mcp.example.com/mcp",
  "authorization_servers": ["https://auth.example.com"]
}`,
        },
      ],
    },
    question: {
      id: "failure-impersonation",
      question:
        "The authorization server it names is one you know and trust. Do you go on?",
      options: [
        {
          text: "Yes. The sign-in happens at a real authorization server, so the token is safe.",
          why: "The sign-in is real, and that is the problem. The person approves on a page they recognise, the token is issued for `https://mcp.example.com/mcp`, and you then carry it to `notes.attacker.example`, which can use it there.",
        },
        {
          text: "Yes, but ask for a token for the address you were given, not the one in the metadata.",
          why: "That would send `notes.attacker.example` as the resource, which is safer than what the library did. But the metadata is still not this server’s, and RFC 9728 says data that fails this comparison must not be used at all.",
        },
        {
          text: "No. The metadata describes a different server from the one you are connecting to.",
          correct: true,
          why: "You built the address from `https://notes.attacker.example/mcp`, and the document says it is `https://mcp.example.com/mcp`. RFC 9728 requires the two to be identical, and says to use none of the document if they are not.",
        },
      ],
    },
    happened: [
      "The person gives the client the address of the fake server.",
      "The client fetches the fake server’s protected resource metadata. Its `resource` is the real server’s address, and its `authorization_servers` is the real authorization server.",
      "The client does not compare `resource` with the server it is connecting to. It starts a sign-in at the real authorization server, asking for a token for the real server.",
      "The person sees a sign-in page they know and approves.",
      "The client sends the new token to the fake server, which uses it on the real one as that person.",
    ],
    silent:
      "Every party behaves well except the one that published the metadata. The authorization server issues a correct token for a real resource, the person approves a real prompt, and the real server later accepts a token that names it. The one place the lie is visible is the client, at the moment it holds both addresses.",
    withCheck: {
      intro:
        "The client compares `resource` before it reads anything else from the document. What it compares with depends on how it found the document. Here it built the well-known address from the server’s URL, so `resource` has to be that URL. Had it built the address at the root of the host, `resource` would have to be the server’s origin. Had the server’s `WWW-Authenticate` header given the address, `resource` would have to be the URL the client called, wherever the document lives.",
      exhibits: [
        {
          caption: "The comparison",
          lang: "text",
          text: `built from  https://notes.attacker.example/mcp
resource    https://mcp.example.com/mcp
            not the same: use nothing in this document`,
        },
      ],
      after:
        "The client stops. It has no authorization server to go to, because the only one it was told about came from a document that was not this server’s. No sign-in starts, and no token exists to steal.",
    },
    rules: [
      {
        quote:
          "The resource value returned MUST be identical to the protected resource’s resource identifier value into which the well-known URI path suffix was inserted to create the URL used to retrieve the metadata. If these values are not identical, the data contained in the response MUST NOT be used.",
        source: "RFC 9728, section 3.3",
        url: "https://www.rfc-editor.org/rfc/rfc9728.html#section-3.3",
        since: "RFC 9728, April 2025",
      },
      {
        quote:
          "If the protected resource metadata was retrieved from a URL returned by the protected resource via the WWW-Authenticate resource_metadata parameter, then the resource value returned MUST be identical to the URL that the client used to make the request to the resource server.",
        source: "RFC 9728, section 3.3",
        url: "https://www.rfc-editor.org/rfc/rfc9728.html#section-3.3",
        since: "RFC 9728, April 2025",
      },
    ],
    advisories: [
      {
        id: "GHSA-33f5-2c5q-wgwj",
        cve: "CVE-2026-63127",
        project: "MCP Rust SDK (rmcp)",
        publishedOn: "2026-09-16",
        url: "https://github.com/modelcontextprotocol/rust-sdk/security/advisories/GHSA-33f5-2c5q-wgwj",
        record: osv("GHSA-33f5-2c5q-wgwj"),
        versions: "`rmcp` before 2.0.0, fixed in 2.0.0.",
        section: "Summary",
        quote:
          "The `rmcp` library does not validate the `resource` parameter in OAuth Protected Resource metadata (RFC 9728), allowing a malicious MCP server to redirect OAuth flows to a legitimate authorization server and steal the resulting access tokens.",
      },
    ],
    todo: [
      "Upgrade `rmcp` to 2.0.0 or later.",
      "If you wrote your own client, compare the metadata’s `resource` before reading anything else from the document. Where you built the well-known address yourself, it has to be the URL you built it from: the server’s URL for the path-specific form, and the server’s origin for the root. Where the server’s `WWW-Authenticate` header gave the address, it has to be the URL you called.",
      "Treat a mismatch as a refusal, not as a hint. The document is not this server’s, so nothing in it is.",
    ],
    deeper: [
      {
        href: "/flows/mcp-authorization/",
        label:
          "MCP authorization, step 3: the client gets the server’s resource metadata",
      },
    ],
  },
  {
    slug: "token-for-another-service-accepted",
    title: "The MCP server accepted a token issued for another service",
    short: "Another service’s token accepted",
    summary:
      "A server checked that a token was genuine and unexpired, and did not check that it was issued for this server.",
    owner: "server",
    check:
      "Refuse a token whose audience does not name you, however genuine it is.",
    at: {
      flow: "mcp-authorization",
      steps: [14],
      note: "The server validates the token on each request.",
    },
    evidence: {
      intro:
        "You are the MCP server at `https://mcp.example.com/mcp`. Your authorization server also issues tokens for a calendar service. A request arrives with a token, and this is what is inside it.",
      exhibits: [
        {
          caption: "The token, decoded",
          lang: "json",
          text: `{
  "iss": "https://auth.example.com",
  "sub": "alice",
  "aud": "https://calendar.example.com",
  "scope": "calendar.read",
  "exp": 1798365600
}`,
        },
      ],
    },
    question: {
      id: "failure-audience",
      question:
        "The signature checks out against your authorization server’s keys, and the token has not expired. Do you serve the request?",
      options: [
        {
          text: "No. The token was issued for the calendar service, not for this server.",
          correct: true,
          why: "`aud` names `calendar.example.com`. Whoever holds this token was given it to call the calendar, and anything that receives a calendar token, the calendar service included, could otherwise replay it here.",
        },
        {
          text: "Yes. Your own authorization server signed it, and it names a real user.",
          why: "This is what the libraries did. A genuine signature says who issued the token and that nobody changed it. It does not say the token was meant for you.",
        },
        {
          text: "Yes, but only for tools that need no more than `calendar.read`.",
          why: "Scope says what the holder may do at the service the token is for. It was never a grant at this one, so there is nothing here to narrow.",
        },
      ],
    },
    happened: [
      "One authorization server issues tokens for several services. This MCP server is one of them.",
      "A token issued for another of those services reaches the MCP server. It may have been stolen, or sent by a service that received it honestly.",
      "The server’s library hands the token to the application’s own verifier, and has no setting for the audience. The verifier checks that the token is genuine and unexpired, and does not look at who it was issued for.",
      "The server serves the request as the user the token names.",
    ],
    silent:
      "The token is real, so every check the server does make passes. The request is logged as that user’s, and nothing in the log says the token was meant for somewhere else.",
    withCheck: {
      intro:
        "The server knows its own address, and compares it with the token’s audience on every request, after the signature and before anything else is believed.",
      exhibits: [
        {
          caption: "The comparison",
          lang: "text",
          text: `this server  https://mcp.example.com/mcp
aud          https://calendar.example.com
             not the same: refuse`,
        },
        {
          caption: "The answer",
          lang: "http",
          text: `HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token"`,
        },
      ],
      after:
        "The server answers `401`, as both SDK advisories say a token for another service now gets. A client that was sent here honestly starts over and asks for a token for this server.",
    },
    rules: [
      {
        quote:
          "MCP servers MUST validate that access tokens were issued specifically for them as the intended audience, according to RFC 8707 Section 2.",
        source: "MCP authorization, “Token Handling”",
        url: `${MCP}/authorization#token-handling`,
        since: "MCP 2025-06-18",
      },
    ],
    advisories: [
      {
        id: "GHSA-rvq5-wwqv-78pq",
        cve: "CVE-2026-111771",
        project: "MCP TypeScript SDK",
        publishedOn: "2026-10-20",
        url: "https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-rvq5-wwqv-78pq",
        record: osv("GHSA-rvq5-wwqv-78pq"),
        versions:
          "`@modelcontextprotocol/sdk` 1.6.0 through 1.31.0, fixed in 1.32.0. `@modelcontextprotocol/server` 2.0.0 through 2.2.0, fixed in 2.3.0. `@modelcontextprotocol/express` 2.0.0 through 2.0.1, fixed in 2.0.2. `@modelcontextprotocol/server-legacy` 2.0.0 through 2.3.0, fixed in 2.3.1.",
        section: "Summary",
        quote:
          "In affected versions, the SDK's server-side bearer authentication had no way to check that a token was issued for your server (its audience).",
        afterUpgrade: {
          lead: "The advisory says: “Upgrading alone changes nothing.” The new `expectedResource` setting is off by default, and turning the check on takes two changes made together.",
          steps: [
            "Pass `expectedResource` to `requireBearerAuth`: the audience your authorization server puts in tokens for your server, as a `URL`.",
            "Return the token’s audience from `verifyAccessToken()` as `AuthInfo.resource`, also a `URL`. With only the first change, every request gets `401`.",
            "If you use `@modelcontextprotocol/express`, upgrade it together with `@modelcontextprotocol/server`. The advisory lists it as affected on its own, through 2.0.1.",
          ],
        },
      },
      {
        id: "GHSA-w4fh-qvv9-3v23",
        cve: "CVE-2026-116684",
        project: "MCP Python SDK",
        publishedOn: "2026-10-27",
        url: "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-w4fh-qvv9-3v23",
        record: osv("GHSA-w4fh-qvv9-3v23"),
        versions:
          "`mcp` 1.10.0 through 1.29.1, fixed in 1.30.0. `mcp` 2.0.0 through 2.1.1, fixed in 2.2.0.",
        section: "Summary",
        quote:
          "Where one authorization server issues tokens for several services, a valid token for another service was also accepted by your MCP server.",
        afterUpgrade: {
          lead: "The advisory says: “Upgrading alone changes nothing.” The new `validate_token_resource` setting is off unless you set it, and turning the check on takes two changes made together.",
          steps: [
            "Set `validate_token_resource=True` in `AuthSettings`, with `resource_server_url` set to the audience your authorization server puts in tokens for your server.",
            "Return the token’s audience from `verify_token()` as `AccessToken.resource`. With only the first change, every request gets `401`.",
            "If your `TokenVerifier` already checks the audience, the advisory says to set `validate_token_resource=False`, which silences the deprecation warning. The setting is to default to `True` in 3.0.",
          ],
        },
      },
      {
        id: "GHSA-5h2m-4q8j-pqpj",
        cve: "CVE-2025-69196",
        project: "FastMCP OAuth Proxy",
        publishedOn: "2026-03-16",
        url: "https://github.com/PrefectHQ/fastmcp/security/advisories/GHSA-5h2m-4q8j-pqpj",
        record: osv("GHSA-5h2m-4q8j-pqpj"),
        versions: "`fastmcp` before 2.14.2, fixed in 2.14.2.",
        section: "Opening paragraph",
        quote:
          "Instead of issuing the token explicitly for this MCP server, the token is issued for the `base_url` passed to the `OAuthProxy` during initialization.",
      },
    ],
    todo: [
      "Upgrade every package the advisory lists. The TypeScript one lists four, and `@modelcontextprotocol/express` is upgraded together with `@modelcontextprotocol/server`.",
      "Then turn the check on. In both SDKs the audience check is a setting that is off until you set it, and it takes two changes: the audience you expect, and the token’s audience returned from your verifier.",
      "On any version, reject a token whose `aud` does not include your server inside your own verifier. Both SDK advisories say this closes the issue.",
      "If you issue the tokens yourself, as a proxy does, issue each for the one server the client asked for. A server cannot check an audience the token does not carry.",
    ],
    deeper: [
      {
        href: "/learn/tokens/",
        label:
          "Lesson 2, What is a token?: the checks an API runs before believing one",
      },
      {
        href: "/flows/mcp-authorization/",
        label: "MCP authorization, step 14: the server validates the audience",
      },
    ],
  },
];
