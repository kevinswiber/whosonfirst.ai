/**
 * What else is on the record of failures, beside what is written up in
 * records.ts. Kept apart from index.ts and free of imports that need the
 * site's build, so that scripts/failure-check.mjs can read it as it is.
 */
import type { Owner } from "./types";

/** The day every advisory and rule here was last read. */
export const READ_ON = "2026-12-27";

/** An advisory that is on the record and has no page yet. */
export interface Listed {
  id: string;
  cve?: string;
  project: string;
  publishedOn: string;
  /** The advisory's own title, copied from it. */
  title: string;
  url: string;
  /** The same advisory as OSV serves it. */
  record: string;
}

export interface ListedGroup {
  /** The check, in plain words. */
  check: string;
  owner: Owner;
  entries: Listed[];
}

const osv = (id: string) => `https://api.osv.dev/v1/vulns/${id}`;

/**
 * Read in full on 27 December 2026 and not yet written up. Each `title` is the
 * advisory's own, so nothing here is this site's claim but the grouping.
 */
export const alsoOnRecord: ListedGroup[] = [
  {
    check:
      "Ask the person again for each new client, when one sign-in stands in for many",
    owner: "proxy",
    entries: [
      {
        id: "GHSA-c2jp-c369-7pvx",
        project: "FastMCP",
        publishedOn: "2025-10-29",
        title:
          "FastMCP Auth Integration Allows for Confused Deputy Account Takeover",
        url: "https://github.com/jlowin/fastmcp/security/advisories/GHSA-c2jp-c369-7pvx",
        record: osv("GHSA-c2jp-c369-7pvx"),
      },
      {
        id: "GHSA-rww4-4w9c-7733",
        cve: "CVE-2026-27124",
        project: "FastMCP",
        publishedOn: "2026-03-31",
        title:
          "FastMCP: Missing Consent Verification in OAuth Proxy Callback Facilitates Confused Deputy Vulnerabilities",
        url: "https://github.com/PrefectHQ/fastmcp/security/advisories/GHSA-rww4-4w9c-7733",
        record: osv("GHSA-rww4-4w9c-7733"),
      },
    ],
  },
  {
    check: "Issue each token for the server the client asked for",
    owner: "proxy",
    entries: [
      {
        id: "GHSA-5h2m-4q8j-pqpj",
        cve: "CVE-2025-69196",
        project: "FastMCP",
        publishedOn: "2026-03-16",
        title: "FastMCP OAuth Proxy token reuse across MCP servers",
        url: "https://github.com/PrefectHQ/fastmcp/security/advisories/GHSA-5h2m-4q8j-pqpj",
        record: osv("GHSA-5h2m-4q8j-pqpj"),
      },
    ],
  },
  {
    check: "Tie a session, and what was started in it, to whoever signed in",
    owner: "server",
    entries: [
      {
        id: "GHSA-jpw9-pfvf-9f58",
        cve: "CVE-2026-52869",
        project: "MCP Python SDK",
        publishedOn: "2026-07-16",
        title:
          "MCP Python SDK: HTTP transports serve session requests without verifying the authenticated principal",
        url: "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-jpw9-pfvf-9f58",
        record: osv("GHSA-jpw9-pfvf-9f58"),
      },
      {
        id: "GHSA-hvrp-rf83-w775",
        cve: "CVE-2026-52870",
        project: "MCP Python SDK",
        publishedOn: "2026-07-16",
        title:
          "MCP Python SDK: Experimental task handlers allow any client to access and cancel other clients' tasks",
        url: "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-hvrp-rf83-w775",
        record: osv("GHSA-hvrp-rf83-w775"),
      },
      {
        id: "GHSA-22jm-h49p-29qw",
        cve: "CVE-2026-111767",
        project: "MCP TypeScript SDK",
        publishedOn: "2026-10-20",
        title:
          "MCP TypeScript SDK: Experimental tasks were not tied to the session that created them",
        url: "https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-22jm-h49p-29qw",
        record: osv("GHSA-22jm-h49p-29qw"),
      },
    ],
  },
  {
    check: "Follow a redirect to another origin with nothing secret attached",
    owner: "client",
    entries: [
      {
        id: "GHSA-9g45-5xwm-f3wc",
        cve: "CVE-2026-64684",
        project: "MCP Rust SDK (rmcp)",
        publishedOn: "2026-09-17",
        title:
          "RMCP: Custom HTTP headers leak to cross-origin redirect targets",
        url: "https://github.com/modelcontextprotocol/rust-sdk/security/advisories/GHSA-9g45-5xwm-f3wc",
        record: osv("GHSA-9g45-5xwm-f3wc"),
      },
      {
        id: "GHSA-6prh-2h8m-c8cw",
        cve: "CVE-2026-111769",
        project: "MCP TypeScript SDK",
        publishedOn: "2026-10-20",
        title:
          "MCP TypeScript client SDK: HTTP client transports and OAuth requests followed cross-origin redirects and re-sent custom headers and request bodies",
        url: "https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-6prh-2h8m-c8cw",
        record: osv("GHSA-6prh-2h8m-c8cw"),
      },
      {
        id: "GHSA-5h93-6whr-6q8j",
        cve: "CVE-2026-116685",
        project: "MCP Python SDK",
        publishedOn: "2026-10-27",
        title:
          "Model Context Protocol Python SDK: HTTP client transports followed cross-origin redirects carrying custom headers and bodies",
        url: "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-5h93-6whr-6q8j",
        record: osv("GHSA-5h93-6whr-6q8j"),
      },
    ],
  },
  {
    check: "Hold the line on the way to a code or a token",
    owner: "authorization-server",
    entries: [
      {
        id: "GHSA-4pc9-x2fx-p7vj",
        cve: "CVE-2025-4143",
        project: "Cloudflare workers-oauth-provider",
        publishedOn: "2025-05-01",
        title:
          "@cloudflare/workers-oauth-provider missing validation of redirect_uri on authorize endpoint",
        url: "https://github.com/cloudflare/workers-oauth-provider/security/advisories/GHSA-4pc9-x2fx-p7vj",
        record: osv("GHSA-4pc9-x2fx-p7vj"),
      },
      {
        id: "GHSA-qgp8-v765-qxx9",
        cve: "CVE-2025-4144",
        project: "Cloudflare workers-oauth-provider",
        publishedOn: "2025-05-01",
        title:
          "@cloudflare/workers-oauth-provider PKCE bypass via downgrade attack",
        url: "https://github.com/cloudflare/workers-oauth-provider/security/advisories/GHSA-qgp8-v765-qxx9",
        record: osv("GHSA-qgp8-v765-qxx9"),
      },
      {
        id: "GHSA-pw9m-5jxm-xr6h",
        cve: "CVE-2026-53512",
        project: "Better Auth",
        publishedOn: "2026-07-07",
        title:
          "Better Auth: OAuth refresh-token replay via missing client authentication on oidc-provider and mcp plugins",
        url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-pw9m-5jxm-xr6h",
        record: osv("GHSA-pw9m-5jxm-xr6h"),
      },
      {
        id: "GHSA-q84f-53jg-9ppm",
        cve: "CVE-2026-109346",
        project: "Better Auth",
        publishedOn: "2026-10-27",
        title:
          "better-auth: Device login approval does not show the requesting client or permissions",
        url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-q84f-53jg-9ppm",
        record: osv("GHSA-q84f-53jg-9ppm"),
      },
    ],
  },
];

/**
 * The other side of a check: it works, and the reader is the one refused. Each
 * row rests on a project's own changelog, read as the project publishes it.
 */
export interface Refusal {
  /** What the reader sees. */
  see: string;
  /** The check that is doing it. */
  check: string;
  /** What it usually means. md-lite. */
  means: string;
  source: { label: string; url: string; quote: string };
}

export const refusals: Refusal[] = [
  {
    see: "A sign-in is refused because the redirect URI does not match",
    check:
      "The authorization server compares the redirect URI with what the client registered",
    means:
      "`http://localhost` and `http://127.0.0.1` are different strings, and some servers register one and some the other. One client changed from the first to the second, and two releases later fixed a mismatch for servers with a pre-registered client.",
    source: {
      label: "Claude Code changelog, 2.1.229 and 2.1.231",
      url: "https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md",
      quote:
        "Fixed MCP OAuth with strict authorization servers by using `127.0.0.1` instead of `localhost` in the redirect URI",
    },
  },
  {
    see: "A tool call fails and the client says your sign-in has expired",
    check:
      "The server answers `403` with `insufficient_scope`: the token is good and lacks a permission",
    means:
      "Signing in again the same way gets the same token and the same refusal. The client has to ask for the scope the server named.",
    source: {
      label: "Claude Code changelog, 2.1.274",
      url: "https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md",
      quote:
        "Fixed MCP tool calls refused with 403 insufficient_scope being reported as an expired sign-in: the error now names the missing permissions and points to `/mcp` re-authentication",
    },
  },
  {
    see: "The authorization server refuses the `resource` the client sent",
    check:
      "The authorization server compares `resource` with the address the server published, character for character",
    means:
      "The client rewrote the address on the way, and `https://example.com` arrived as `https://example.com/`.",
    source: {
      label: "MCP TypeScript SDK client changelog, 2.1.0",
      url: "https://github.com/modelcontextprotocol/typescript-sdk/blob/main/packages/client/CHANGELOG.md",
      quote:
        "Previously a pathless `resource` such as `https://example.com` was normalized to `https://example.com/` via `URL.href`",
    },
  },
];
