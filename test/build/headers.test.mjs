// The headers every response carries: the `/*` block of the built `_headers`
// file. The browser tests serve every page with them, and fail on a page that
// breaks its own content security policy.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { SITE_HEADERS } from "../support/site.mjs";

test("every response carries a content security policy and the headers beside it", () => {
  const csp = SITE_HEADERS["content-security-policy"] ?? "";
  assert.deepEqual(
    [
      [/default-src 'self'/.test(csp), "a default of this origin only"],
      [/object-src 'none'/.test(csp), "no plugins"],
      [/base-uri 'self'/.test(csp), "a fixed base address"],
      [/frame-ancestors 'none'/.test(csp), "no framing"],
      [SITE_HEADERS["x-content-type-options"] === "nosniff", "nosniff"],
      [
        /max-age=\d{7,}/.test(SITE_HEADERS["strict-transport-security"] ?? ""),
        "HTTPS only, for months",
      ],
      [!!SITE_HEADERS["referrer-policy"], "a referrer policy"],
    ]
      .filter(([ok]) => !ok)
      .map(([, what]) => `missing: ${what}`),
    [],
  );
});

// Cloudflare adds its Web Analytics script to each page as it serves it. The
// build has no such script, so no browser test here would notice a policy that
// let in more than that one.
test("the policy names one address at another origin, and only for a script", () => {
  const csp = SITE_HEADERS["content-security-policy"] ?? "";
  const outside = csp
    .split(";")
    .map((directive) => directive.trim().split(/\s+/))
    .flatMap(([name, ...sources]) =>
      sources
        .filter((s) => /^[a-z][a-z0-9+.-]*:\/\//i.test(s) || s === "*")
        .map((s) => `${name} ${s}`),
    );
  assert.deepEqual(outside, [
    "script-src https://static.cloudflareinsights.com/beacon.min.js/",
  ]);
});
