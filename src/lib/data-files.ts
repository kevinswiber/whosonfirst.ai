/**
 * The site's data as JSON, at /data/<name>.json: the records the pages are
 * built from, for a script or an agent to read without taking them out of a
 * page. Each file is written by the route of the same name under
 * src/pages/data/, when the site is built, and is a static file after that.
 *
 * A file says what its pages say and nothing more. What is kept for the
 * people who review a record, such as a source's copied passage or a
 * review's rationale, is left out. An implementation's `parties` is kept: it
 * names the parts of the flow's diagram the product fills, which its role
 * says in words on the page.
 * Text is as the data files write it: the site's inline Markdown, with
 * `code`, **bold** and [links](/path/) whose paths are on the site.
 *
 * Every file opens the same way: what it is, the month the data was last
 * checked against its sources, the license and where the source is kept.
 * src/integrations/markdown-pages.mjs lists the files in /llms.txt from that
 * opening, and test/build/data-files.test.mjs checks what they say.
 */
import { CONTENT_LICENSE, REVIEWED_ISO, SOURCE } from "../data/site";

export interface DataFile {
  /** What the file holds, in a sentence or two. /llms.txt shows it. */
  description: string;
  /** The month the data was last checked against its sources, as YYYY-MM. */
  reviewed: string;
  license: string;
  /** Where the site's source is kept, and where a correction is filed. */
  source: string;
}

/** The opening every file shares. */
export const opening = (description: string): DataFile => ({
  description,
  reviewed: REVIEWED_ISO,
  license: CONTENT_LICENSE,
  source: SOURCE,
});

/** A path on the site as a full address. */
export const at = (path: string, site: URL | undefined) =>
  new URL(path, site ?? "https://whosonfirst.ai").href;

/** A data file as the response its route sends. */
export const json = (data: DataFile & Record<string, unknown>) =>
  new Response(`${JSON.stringify(data, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
