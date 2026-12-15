// The digests of the scripts written into the pages, added to the content
// security policy when the site is built: src/integrations/script-hashes.mjs.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  allowScripts,
  inlineScripts,
  scriptHash,
} from "../../src/integrations/script-hashes.mjs";

const HEADERS = `# A comment that says script-src 'self'.
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' https://example.com/; style-src 'self'
  X-Frame-Options: DENY
`;

test("a script is read as it is written, whatever kind it is", () => {
  assert.deepEqual(
    inlineScripts(
      `<head><script>\n  one("&amp;", "é");\n</script>
       <SCRIPT type="module">two()</SCRIPT>
       <script type="speculationrules">{"prerender":[]}</script></head>`,
    ),
    ['\n  one("&amp;", "é");\n', "two()", '{"prerender":[]}'],
  );
});

test("a file and a block of data are not scripts written into the page", () => {
  assert.deepEqual(
    inlineScripts(
      `<script type="module" src="/_astro/a.js"></script>
       <script type="application/ld+json">{"name":"<script>"}</script>
       <script class="dg-data" type="application/json">{}</script>`,
    ),
    [],
  );
});

test("a digest is the one a browser asks for", () => {
  // printf 'alert(1)' | openssl dgst -sha256 -binary | base64
  assert.equal(
    scriptHash("alert(1)"),
    "'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='",
  );
});

test("each script is named once, after 'self', and nothing else changes", () => {
  const [one, two] = ["one()", "two()"].map(scriptHash).sort();
  assert.equal(
    allowScripts(HEADERS, [
      "<script>one()</script><script>two()</script>",
      "<script>one()</script>",
    ]),
    HEADERS.replace(
      "script-src 'self' https",
      `script-src 'self' ${one} ${two} https`,
    ),
  );
});

test("the build stops when there is no one policy to add them to", () => {
  const page = ["<script>one()</script>"];
  const line = HEADERS.split("\n")[2];
  for (const headers of [
    HEADERS.replace(line, ""),
    HEADERS.replace(line, `${line}\n${line}`),
    HEADERS.replace("; script-src 'self'", ""),
  ])
    assert.throws(() => allowScripts(headers, page), /needs one Content-Sec/);
});

test("the build stops when the policy is longer than the host takes", () => {
  const page = Array.from({ length: 40 }, (_, i) => `<script>${i}</script>`);
  assert.throws(
    () => allowScripts(HEADERS, page),
    /2\d{3} characters with the digests of 40 scripts/,
  );
});
