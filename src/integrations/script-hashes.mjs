/**
 * The scripts a page may run, named one by one in the content security policy.
 *
 * Some scripts are written into the page itself: the theme switch has to run
 * before the first paint, and Astro puts a small script in the page rather than
 * in a file of its own. `public/_headers` allows none of them. After the site
 * is built, each one is read back from the pages and its SHA-256 is added to
 * `script-src`, so a browser runs those and refuses any other.
 *
 * A digest covers every character of the script, so it is taken from the page
 * as built and nothing may change a page's script after this has run. It runs
 * before the passages of the search are written: the Worker sends the same
 * policy with a search, and takes it from the finished `_headers`.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The host’s limit: https://developers.cloudflare.com/workers/static-assets/headers/ */
const LONGEST_LINE = 2000;

/**
 * Blocks a page carries as data. A browser runs none of them and the policy
 * does not ask about them. Speculation rules are not here: the policy does.
 */
const DATA = new Set(["application/json", "application/ld+json"]);

/** The text of every script written into a page, but for the ones that are data. */
export const inlineScripts = (html) =>
  [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => {
      const type = /\stype="([^"]*)"/i.exec(attributes)?.[1] ?? "";
      return !/\ssrc=/i.test(attributes) && !DATA.has(type.toLowerCase());
    })
    .map(([, , text]) => text);

/** A script's source expression, as a policy writes it. */
export const scriptHash = (text) =>
  `'sha256-${createHash("sha256").update(text).digest("base64")}'`;

/** `_headers` with the scripts of these pages allowed, and no others. */
export function allowScripts(headers, pages) {
  const hashes = [
    ...new Set(pages.flatMap((html) => inlineScripts(html).map(scriptHash))),
  ].sort();
  const policies = headers.match(/^[ \t]+Content-Security-Policy:.*$/gm) ?? [];
  if (policies.length !== 1 || !/[\s;]script-src 'self'/.test(policies[0]))
    throw new Error(
      "public/_headers needs one Content-Security-Policy, with a script-src that starts with 'self', for the build to add the pages’ scripts to.",
    );
  const policy = policies[0].replace(/([\s;]script-src 'self')/, (start) =>
    [start, ...hashes].join(" "),
  );
  if (policy.length > LONGEST_LINE)
    throw new Error(
      `The content security policy is ${policy.length} characters with the digests of ${hashes.length} scripts, and the host takes ${LONGEST_LINE} on a line of _headers. Move a script out of its page and into a file: in an .astro component, import it from a module in src/.`,
    );
  return headers.replace(policies[0], () => policy);
}

/** Every page of the build, with the one for an address the site does not have. */
const pagesIn = (root) =>
  readdirSync(root, { recursive: true })
    .filter((file) => file.endsWith(".html"))
    .map((file) => readFileSync(join(root, file), "utf8"));

export default function scriptHashes() {
  return {
    name: "script-hashes",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const file = join(root, "_headers");
        const pages = pagesIn(root);
        const headers = allowScripts(readFileSync(file, "utf8"), pages);
        writeFileSync(file, headers);
        const count = headers.match(/'sha256-/g)?.length ?? 0;
        logger.info(
          `${count} scripts in ${pages.length} pages named in the content security policy`,
        );
      },
    },
  };
}
