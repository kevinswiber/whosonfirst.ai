/**
 * Tools a page offers an agent working in the browser, through WebMCP
 * (https://webmachinelearning.github.io/webmcp/). Each one reads what the site
 * already publishes for programs: a search, the list of pages in /llms.txt,
 * a page's Markdown copy, and the records in /data/. One more opens a page.
 *
 * Nothing here changes what a page shows, and a browser without WebMCP runs
 * none of it. src/layouts/Base.astro calls offerSiteTools() on every page.
 *
 * Where a tool is registered has moved as the draft has. Chrome registers one
 * with `document.modelContext.registerTool()`, with its description and
 * schemas on the tool itself, as its guide to the imperative API and the
 * draft's explainer (README.md in webmachinelearning/webmcp) show. The draft
 * of 14 December 2026 registers one with `window.toolManager.registerTool()`,
 * and puts those fields under `naturalLanguageProperties`. isitagentready.com
 * also looks at `navigator.modelContext`. Each tool is registered once, at the
 * first of these the browser has, in that order. A dictionary ignores members
 * it does not know, so each tool is given in both shapes.
 */
import {
  STATUS_LABEL,
  type StdStatus,
  type StdTopic,
  TOPIC_LABEL,
} from "../data/types.ts";
import { quickMatches } from "./quick-matches.mjs";

type Json = Record<string, unknown>;

export interface SiteTool {
  name: string;
  title: string;
  description: string;
  inputSchema: Json;
  outputSchema: Json;
  annotations: { readOnlyHint: boolean };
  execute(input?: Json, options?: { signal?: AbortSignal }): Promise<Json>;
}

export interface SiteToolsContext {
  /** The origin the page was served from. Every tool reads from it. */
  origin: string;
  /** The site's own origin, from the page's canonical link, if it differs. */
  siteOrigin?: string;
  fetch?: typeof fetch;
  /** Opens an address in this tab. */
  go?: (href: string) => void;
}

interface ToolRegistry {
  registerTool(tool: Json, options?: { signal?: AbortSignal }): unknown;
}

// The longest question a search takes, as src/search/search.ts holds it.
const MAX_QUESTION = 500;

const STATUSES = Object.keys(STATUS_LABEL) as StdStatus[];
const TOPICS = Object.keys(TOPIC_LABEL) as StdTopic[];
const listed = (labels: Record<string, string>) =>
  Object.entries(labels)
    .map(([key, label]) => `${key} (${label})`)
    .join(", ");

const PATH = {
  type: "string",
  minLength: 1,
  description:
    "A page of this site: its path, such as /flows/dpop/, or its full address. The addresses list_pages and search_guide give are accepted as they are.",
};

/**
 * The page an address names, at the origin the page was served from. A page's
 * address has no dot in it, and ends in a slash. Its Markdown copy and its
 * HTML file, at index.md and index.html, name the same page.
 */
export function pageAddress(
  address: string,
  origin: string,
  siteOrigin = origin,
): URL {
  let url: URL;
  try {
    url = new URL(address.trim(), `${origin}/`);
  } catch {
    throw new Error(
      `“${address}” is not an address. Give a path such as /flows/dpop/.`,
    );
  }
  if (url.origin !== origin && url.origin !== siteOrigin)
    throw new Error(
      "Only pages of this site can be read or opened. Give a path such as /flows/dpop/.",
    );
  let path = url.pathname.replace(/index\.(md|html)$/, "");
  if (!path.endsWith("/")) path += "/";
  if (path.includes(".") || path.includes("//"))
    throw new Error(
      `${path} is not a page of this site. list_pages gives every page.`,
    );
  return new URL(`${path}${url.hash}`, origin);
}

async function read(
  context: SiteToolsContext,
  path: string,
  signal?: AbortSignal,
  init: RequestInit = {},
): Promise<Response> {
  const response = await (context.fetch ?? fetch)(
    new URL(path, context.origin),
    {
      ...init,
      signal,
    },
  );
  if (response.status === 404)
    throw new Error(
      `There is no page at ${new URL(path, context.origin).pathname}. list_pages gives every page.`,
    );
  if (!response.ok)
    throw new Error(
      `${new URL(path, context.origin).pathname} answered ${response.status}. Try again.`,
    );
  return response;
}

/** A page as list_pages gives it: one line of /llms.txt. */
export interface ListedPage {
  section: string;
  title: string;
  url: string;
  markdown: string;
  summary: string;
}

/**
 * The pages /llms.txt links to, under the heading each comes under. A page is
 * linked by its Markdown copy. The data files it also links to are left out:
 * list_flows and list_standards read those.
 */
export function listedPages(index: string): ListedPage[] {
  const pages: ListedPage[] = [];
  let section = "";
  for (const line of index.split("\n")) {
    const heading = line.match(/^## (.+)$/);
    if (heading) section = heading[1].trim();
    const link = line.match(/^- \[(.+?)\]\((\S+?\/index\.md)\)(?::\s*(.*))?$/);
    if (!link) continue;
    pages.push({
      section,
      title: link[1],
      url: link[2].replace(/index\.md$/, ""),
      markdown: link[2],
      summary: link[3]?.trim() ?? "",
    });
  }
  return pages;
}

const text = (value: unknown, name: string, max = Infinity) => {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${name} is required.`);
  if ([...value].length > max)
    throw new Error(`${name} is at most ${max} characters.`);
  return value;
};

const optional = (
  value: unknown,
  name: string,
  allowed?: readonly string[],
) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new Error(`${name} is a string.`);
  if (allowed && !allowed.includes(value))
    throw new Error(`${name} is one of: ${allowed.join(", ")}.`);
  return value;
};

/** The tools, reading from the origin the page was served from. */
export function siteTools(context: SiteToolsContext): SiteTool[] {
  const at = (path: string) => new URL(path, context.origin).href;
  // The address to cite: the site's own, where a preview or a copy serves it.
  const cite = (path: string) =>
    new URL(path, context.siteOrigin ?? context.origin).href;
  const page = (address: unknown) =>
    pageAddress(text(address, "path"), context.origin, context.siteOrigin);

  return [
    {
      name: "search_guide",
      title: "Search the guide",
      description:
        "Search Who’s on First, a field guide to agent authentication and authorization, for a term, a standard or a question in plain words. Gives the passages that match, best first, each with the address of its page. Read a page with read_page.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            minLength: 1,
            maxLength: MAX_QUESTION,
            description:
              "A term, an RFC number or a question, such as “token exchange” or “How does an agent prove which key it holds?”",
          },
        },
        required: ["query"],
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          searched: {
            enum: ["full", "names"],
            description:
              "full: the whole text of the guide. names: only the names and summaries of its pages, when the full search could not answer.",
          },
          note: { type: "string" },
          results: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                section: { type: "string" },
                type: { type: "string" },
                url: { type: "string" },
                excerpt: { type: "string" },
              },
              required: ["title", "type", "url", "excerpt"],
            },
          },
        },
        required: ["searched", "results"],
      },
      annotations: { readOnlyHint: true },
      async execute(input = {}, { signal } = {}) {
        // The one address the Worker answers for this question, as
        // plainQuestion() and searchAddress() in src/search/search.ts make it.
        const plain = text(input.query, "query", MAX_QUESTION)
          .normalize("NFKC")
          .trim()
          .replace(/\s+/g, " ");
        let note: string;
        try {
          const response = await (context.fetch ?? fetch)(
            at(`/search?${new URLSearchParams({ q: plain, format: "json" })}`),
            { headers: { Accept: "application/json" }, signal },
          );
          const answer = (await response.json().catch(() => ({}))) as {
            results?: {
              href: string;
              title: string;
              section: string;
              type: string;
              excerpt: string;
            }[];
            error?: string;
          };
          if (response.ok && answer.results)
            return {
              searched: "full",
              results: answer.results.map((r) => ({
                title: r.title,
                section: r.section,
                type: r.type,
                url: cite(r.href),
                excerpt: r.excerpt,
              })),
            };
          note = answer.error ?? `The full search answered ${response.status}.`;
        } catch (error) {
          if (signal?.aborted) throw error;
          note = "The full search could not be reached.";
        }
        const names = await (
          await read(context, "/search/quick-matches.json", signal)
        ).json();
        return {
          searched: "names",
          note: `${note} These results match only the names and summaries of pages.`,
          results: quickMatches(names, plain).map(
            (r: {
              href: string;
              title: string;
              type: string;
              summary: string;
            }) => ({
              title: r.title,
              type: r.type,
              url: cite(r.href),
              excerpt: r.summary,
            }),
          ),
        };
      },
    },
    {
      name: "list_pages",
      title: "List the pages",
      description:
        "List every page of Who’s on First, a field guide to agent authentication and authorization, in reading order: lessons, flows, comparisons, deployments, concepts, the standards tracker and the glossary. Each has its address, the address of its Markdown copy and a one-line summary.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          pages: {
            type: "array",
            items: {
              type: "object",
              properties: {
                section: { type: "string" },
                title: { type: "string" },
                url: {
                  type: "string",
                  description: "The page itself, the address to cite.",
                },
                markdown: { type: "string", description: "Its Markdown copy." },
                summary: { type: "string" },
              },
              required: ["section", "title", "url", "markdown", "summary"],
            },
          },
        },
        required: ["pages"],
      },
      annotations: { readOnlyHint: true },
      async execute(_input = {}, { signal } = {}) {
        const index = await (await read(context, "/llms.txt", signal)).text();
        return { pages: listedPages(index) };
      },
    },
    {
      name: "read_page",
      title: "Read a page",
      description:
        "Read a page of Who’s on First as Markdown: everything the page says in words, including a flow’s steps and its sequence diagram as Mermaid. Each page gives the month it was last checked and links to its sources.",
      inputSchema: {
        type: "object",
        properties: { path: PATH },
        required: ["path"],
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "The page itself, the address to cite.",
          },
          markdown: { type: "string" },
        },
        required: ["url", "markdown"],
      },
      annotations: { readOnlyHint: true },
      async execute(input = {}, { signal } = {}) {
        const url = page(input.path);
        url.hash = "";
        const markdown = await (
          await read(context, `${url.pathname}index.md`, signal)
        ).text();
        return { url: cite(url.pathname), markdown };
      },
    },
    {
      name: "list_flows",
      title: "List the flows",
      description:
        "List the authentication and authorization flows the guide draws step by step: for each, whether a person takes part, what it is for in one line, the standards it rests on, and how settled those standards are.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          reviewed: {
            type: "string",
            description: "The month the records were last checked.",
          },
          flows: {
            type: "array",
            items: {
              type: "object",
              properties: {
                slug: { type: "string" },
                title: { type: "string" },
                url: { type: "string" },
                human: { type: "string" },
                tagline: { type: "string" },
                rating: { type: "string" },
                basis: { type: "array", items: { type: "string" } },
              },
              required: [
                "slug",
                "title",
                "url",
                "human",
                "tagline",
                "rating",
                "basis",
              ],
            },
          },
        },
        required: ["reviewed", "flows"],
      },
      annotations: { readOnlyHint: true },
      async execute(_input = {}, { signal } = {}) {
        const data = await (
          await read(context, "/data/flows.json", signal)
        ).json();
        return {
          reviewed: data.reviewed,
          flows: data.flows.map((f: Json & { rating: { label: string } }) => ({
            slug: f.slug,
            title: f.title,
            url: f.url,
            human: f.human,
            tagline: f.tagline,
            rating: f.rating.label,
            basis: f.basis,
          })),
        };
      },
    },
    {
      name: "list_standards",
      title: "List the standards",
      description:
        "List the standards the guide tracks for agent authentication and authorization: each one’s status, the line that says where it stands now, what it defines and why it matters for agents. Narrow the list by status, by topic or by name.",
      inputSchema: {
        type: "object",
        properties: {
          status: {
            enum: STATUSES,
            description: `Only standards with this status: ${listed(STATUS_LABEL)}.`,
          },
          topic: {
            enum: TOPICS,
            description: `Only standards on this topic: ${listed(TOPIC_LABEL)}.`,
          },
          name: {
            type: "string",
            description:
              "Only standards whose name, identifier or document reference contains this, such as “DPoP” or “9449”.",
          },
        },
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          reviewed: {
            type: "string",
            description: "The month the records were last checked.",
          },
          standards: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                ref: { type: "string" },
                body: { type: "string" },
                status: { type: "string" },
                detail: { type: "string" },
                summary: { type: "string" },
                agents: { type: "string" },
                topics: { type: "array", items: { type: "string" } },
                url: { type: "string" },
                document: { type: "string" },
              },
              required: ["id", "name", "status", "url"],
            },
          },
        },
        required: ["reviewed", "standards"],
      },
      annotations: { readOnlyHint: true },
      async execute(input = {}, { signal } = {}) {
        const status = optional(input.status, "status", STATUSES);
        const topic = optional(input.topic, "topic", TOPICS);
        const name = optional(input.name, "name")
          ?.toLowerCase()
          .replace(/[\s-]+/g, "");
        const data = await (
          await read(context, "/data/standards.json", signal)
        ).json();
        const squash = (value: unknown) =>
          String(value ?? "")
            .toLowerCase()
            .replace(/[\s-]+/g, "");
        return {
          reviewed: data.reviewed,
          standards: data.standards
            .filter(
              (s: Json & { topics: string[] }) =>
                (!status || s.status === status) &&
                (!topic || s.topics.includes(topic)) &&
                (!name ||
                  [s.id, s.name, s.ref].some((v) => squash(v).includes(name))),
            )
            .map((s: Json) => ({
              id: s.id,
              name: s.name,
              ref: s.ref,
              body: s.body,
              status: s.status,
              detail: s.detail,
              summary: s.summary,
              agents: s.agents,
              topics: s.topics,
              url: s.url,
              document: s.document,
            })),
        };
      },
    },
    {
      name: "open_page",
      title: "Open a page",
      description:
        "Open a page of Who’s on First in this tab, for the person to read. A section of the page can be named after a #. To read a page without leaving this one, use read_page.",
      inputSchema: {
        type: "object",
        properties: { path: PATH },
        required: ["path"],
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: { url: { type: "string" } },
        required: ["url"],
      },
      annotations: { readOnlyHint: false },
      async execute(input = {}, { signal } = {}) {
        const url = page(input.path);
        await read(context, url.pathname, signal, { method: "HEAD" });
        // Answer first: the page that answers is gone once the next one opens.
        setTimeout(() =>
          (context.go ?? ((href) => location.assign(href)))(url.href),
        );
        return { url: url.href };
      },
    },
  ];
}

/**
 * Where this browser registers a tool, if it has WebMCP. In the draft,
 * `document.modelContext` is where an agent finds tools, and has no
 * registerTool(), so a browser that follows the draft passes over it.
 */
function registryOf(win: Window): ToolRegistry | undefined {
  const places = [
    (win.document as Document & { modelContext?: unknown }).modelContext,
    (win as Window & { toolManager?: unknown }).toolManager,
    (win.navigator as Navigator & { modelContext?: unknown }).modelContext,
  ];
  return places.find(
    (place): place is ToolRegistry =>
      typeof (place as ToolRegistry | undefined)?.registerTool === "function",
  );
}

/**
 * Registers the tools until the signal is aborted. Gives the names of those
 * the browser was asked to register: none in a browser without WebMCP.
 */
export function registerSiteTools(
  signal: AbortSignal,
  win: Window = window,
  tools: SiteTool[] = siteTools({
    origin: win.location.origin,
    siteOrigin: siteOriginOf(win.document),
  }),
): string[] {
  const registry = registryOf(win);
  if (!registry || signal.aborted) return [];
  const registered: string[] = [];
  for (const { execute, ...about } of tools) {
    const { name, ...naturalLanguageProperties } = about;
    try {
      const done = registry.registerTool(
        { ...about, naturalLanguageProperties, execute },
        { signal },
      );
      Promise.resolve(done).catch((error) =>
        console.warn(`The ${name} tool was not registered.`, error),
      );
      registered.push(name);
    } catch (error) {
      console.warn(`The ${name} tool was not registered.`, error);
    }
  }
  return registered;
}

/**
 * The site's own origin, from the page's canonical link. A page that is not
 * indexed, as /search/ is not, has none, and names its address in og:url.
 */
export function siteOriginOf(
  doc: Pick<Document, "querySelector">,
): string | undefined {
  const href =
    doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ||
    doc.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content;
  if (!href) return undefined;
  try {
    return new URL(href).origin;
  } catch {
    return undefined;
  }
}

/**
 * Offers the tools while the page is the one in view. A page opened ahead of
 * time offers them once it is shown. A page left offers none, and offers them
 * again if the browser brings it back.
 */
export function offerSiteTools(win: Window = window) {
  let offered: AbortController | undefined;
  const offer = () => {
    if (offered) return;
    offered = new AbortController();
    registerSiteTools(offered.signal, win);
  };
  const withdraw = () => {
    offered?.abort();
    offered = undefined;
  };
  const doc = win.document as Document & { prerendering?: boolean };
  if (doc.prerendering)
    doc.addEventListener("prerenderingchange", offer, { once: true });
  else offer();
  win.addEventListener("pagehide", withdraw);
  win.addEventListener("pageshow", (event) => {
    if (event.persisted) offer();
  });
}
