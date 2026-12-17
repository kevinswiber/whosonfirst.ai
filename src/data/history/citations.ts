import type { Citation } from "../../lib/history.ts";

/**
 * What one specification cites of another, by version.
 *
 * A published specification is written against a revision of each document it
 * relies on, and that revision is often not the latest. Each citation here was
 * read in the citing document, at `source`. `from` and `to` name versions the
 * log knows, as `<entry>@<label>`: the build refuses one it does not. A `to`
 * with no label is a document cited with no revision named.
 *
 * Whether the cited revision is still the current one is not written here. It
 * is worked out from the log, so it stays right as the log grows.
 */
export const citations: Citation[] = [
  {
    from: "mcp-authorization@2026-07-28",
    to: "oauth-2-1@-13",
    kind: "normative",
    how: "requires",
    source:
      "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
  },
  {
    from: "mcp-authorization@2026-07-28",
    to: "cimd@-00",
    kind: "normative",
    how: "recommends",
    source:
      "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
  },
  {
    from: "mcp-client-credentials@2026-07-28",
    to: "oauth-2-1@-13",
    kind: "normative",
    how: "builds on",
    source:
      "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/oauth-client-credentials/2026-07-28/oauth-client-credentials.mdx",
    note: "The extension uses the client secret in the request body or a signed JWT assertion. It recommends the assertion.",
  },
  {
    from: "mcp-ema@2026-07-28",
    to: "id-jag@-04",
    kind: "normative",
    how: "applies",
    source:
      "https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/enterprise-managed-authorization/2026-07-28/enterprise-managed-authorization.mdx",
  },
  {
    from: "aauth-hardt@-11",
    to: "signature-key",
    kind: "normative",
    how: "builds on",
    source:
      "https://www.ietf.org/archive/id/draft-hardt-oauth-aauth-protocol-11.txt",
  },
  {
    from: "aauth-openid@1.0 Draft 00",
    to: "signature-keys-openid",
    kind: "normative",
    how: "builds on",
    source:
      "https://openid.net/specs/aauth-protocol-1_0-00.html#OpenID.SignatureKeys",
    note: "AAuth cites OpenID Signature Keys 1.0 without naming a draft revision.",
  },
  {
    from: "spiffe-client-auth@-03",
    to: "attestation-client-auth@-12",
    kind: "normative",
    how: "profiles",
    source:
      "https://www.ietf.org/archive/id/draft-ietf-oauth-spiffe-client-auth-03.txt",
    note: "For a WIT-SVID, which is sent as the client attestation with that draft’s proof of possession.",
  },
  {
    from: "spiffe-client-auth@-03",
    to: "wimse-creds@-03",
    kind: "normative",
    how: "builds on",
    source:
      "https://www.ietf.org/archive/id/draft-ietf-oauth-spiffe-client-auth-03.txt",
    note: "The WIT-SVID is a SPIFFE profile of the Workload Identity Token.",
  },
  {
    from: "client-attesters@-01",
    to: "attestation-client-auth@-12",
    kind: "normative",
    how: "builds on",
    source:
      "https://www.ietf.org/archive/id/draft-mcguinness-oauth-client-attesters-01.txt",
  },
  {
    from: "wag@-02",
    to: "id-jag@-06",
    kind: "informative",
    how: "refers to",
    source:
      "https://www.ietf.org/archive/id/draft-carleton-workload-authz-grant-02.txt",
    note: "The Workload Authorization Grant draws on the audience, scope and tenant claims in ID-JAG.",
  },
  {
    from: "coaz-mcp@COAZ-MCP 2026-07-28",
    to: "authzen@1.0",
    kind: "normative",
    how: "requires",
    source:
      "https://openid.github.io/authzen/authzen-coaz-mcp-binding-1_0#AUTHZEN",
  },
  {
    from: "coaz-mcp@COAZ-MCP 2026-07-28",
    to: "coaz-framework",
    kind: "normative",
    how: "builds on",
    source:
      "https://openid.github.io/authzen/authzen-coaz-mcp-binding-1_0#COAZFW",
    note: "The binding cites the COAZ Framework without naming a draft revision.",
  },
];
