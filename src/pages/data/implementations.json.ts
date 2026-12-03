import type { APIRoute } from "astro";
import {
  type EvidenceSource,
  implementationProfiles,
} from "../../data/implementations";
import { at, json, opening } from "../../lib/data-files";

const sources = (list: EvidenceSource[]) =>
  list.map((s) => ({
    title: s.title,
    url: s.url,
    publisher: s.publisher,
    ...(s.publishedOn ? { publishedOn: s.publishedOn } : {}),
  }));

/** The reviewed implementation records and deployment reports, by flow. */
export const GET: APIRoute = ({ site }) =>
  json({
    ...opening(
      "For each flow reviewed so far: products that document support for a part of it, and accounts of named organizations using it in production, each with its sources. Coverage is selective. These records do not measure adoption, and two products filling different parts of a flow were not tested together. Mention is not recommendation.",
    ),
    flows: implementationProfiles.map((p) => {
      const page = `/implementations/${p.slug}/`;
      const common = (e: {
        id: string;
        summary: string;
        limits: string;
        qualification?: string;
        sources: EvidenceSource[];
        review: { checkedOn: string };
      }) => ({
        id: e.id,
        url: at(`${page}#field-${e.id}`, site),
        summary: e.summary,
        ...(e.qualification ? { qualification: e.qualification } : {}),
        limits: e.limits,
        sources: sources(e.sources),
        checkedOn: e.review.checkedOn,
      });
      return {
        flow: p.slug,
        url: at(page, site),
        reviewedOn: p.reviewedOn,
        scope: p.scope,
        searchNote: p.searchNote,
        implementations: p.implementations.map((e) => ({
          ...common(e),
          organization: e.organization,
          product: e.product,
          role: e.role,
          parties: e.parties,
          release: e.release,
        })),
        deployments: p.deployments.map((e) => ({
          ...common(e),
          organization: e.organization,
          setting: e.setting,
          attribution: e.attribution,
        })),
        observations: p.observations.map((e) => ({
          ...common(e),
          measure: e.measure,
          unit: e.unit,
          numerator: e.numerator,
          ...(e.denominator !== undefined
            ? { denominator: e.denominator }
            : {}),
          population: e.population,
          ...(e.observedOn ? { observedOn: e.observedOn } : {}),
        })),
        events: p.events,
      };
    }),
  });
