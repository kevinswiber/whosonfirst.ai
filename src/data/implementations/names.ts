/**
 * Names the records give one product, or one maker, in different flows.
 *
 * A record names a product as its source does, so the same product can be
 * called one thing in one flow and another in the next. The directory's
 * product filter takes a reader's choice to mean every name in its group here.
 * Each group says why its names are one product, from the records themselves.
 * Names not listed stand for themselves only: a module or a hosted mode of a
 * product is not the product, so "Spring Security OAuth2 Client" is not
 * "Spring Security", nor is "Claude Code cloud sessions" "Claude Code". Their
 * maker stands for all of them.
 *
 * The build refuses a name here that no record gives.
 */
export interface SameNames {
  names: string[];
  why: string;
}

/** Product names, as `product` in the records, that are one product. */
export const SAME_PRODUCT: SameNames[] = [
  {
    names: [
      "Keycloak",
      "Keycloak ID-JAG receiver",
      "Keycloak Standard Token Exchange V2",
    ],
    why: "The two named ones are features of the Keycloak server, documented in Keycloak’s own guides.",
  },
  {
    names: ["AWS CLI", "AWS CLI v2"],
    why: "The device authorization record covers AWS CLI 2.22.0 and later, which is version 2.",
  },
  {
    names: ["go-spiffe", "go-spiffe (v2)"],
    why: "The WIMSE record covers go-spiffe v2, including the experimental proof verifier added in 2.11.0.",
  },
  {
    names: ["MCP TypeScript SDK client", "MCP TypeScript SDK v2"],
    why: "The DPoP record covers the @modelcontextprotocol/client package at 2.1.0, the client package of version 2 of the SDK.",
  },
];

/** Maker names, as `organization` in the records, that are one maker. */
export const SAME_MAKER: SameNames[] = [
  {
    names: ["Keycloak", "Keycloak project"],
    why: "Records name the Keycloak project by either, for the same product.",
  },
];

/** Refuse a name that no record gives, so a renamed entry cannot drop out unnoticed. */
export function validateNames(products: string[], makers: string[]): void {
  for (const [groups, known, kind] of [
    [SAME_PRODUCT, new Set(products), "product"],
    [SAME_MAKER, new Set(makers), "maker"],
  ] as const)
    for (const { names } of groups)
      for (const name of names)
        if (!known.has(name))
          throw new Error(
            `Implementation names: no record gives the ${kind} ${name}`,
          );
}

const groupOf = (groups: SameNames[], name: string) =>
  groups.find((group) => group.names.includes(name))?.names ?? [name];

/**
 * The entries a reader's choice stands for, by id. A choice that is a
 * product's name is that product under each of its names. One that is a
 * maker's name is everything that maker makes. A name that is both is both.
 */
export function entriesFor(
  name: string,
  entries: { id: string; product: string; organization: string }[],
): string[] {
  const products = groupOf(SAME_PRODUCT, name);
  const makers = groupOf(SAME_MAKER, name);
  return entries
    .filter(
      (entry) =>
        products.includes(entry.product) || makers.includes(entry.organization),
    )
    .map((entry) => entry.id);
}
