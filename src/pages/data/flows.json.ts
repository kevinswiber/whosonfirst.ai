import type { APIRoute } from "astro";
import { basisOf, flows, maturityLabel, rating } from "../../data/flows";
import { implementationProfile } from "../../data/implementations";
import { at, json, opening } from "../../lib/data-files";

/** Each flow: who takes part, the standards it uses and how, and its rating. */
export const GET: APIRoute = ({ site }) =>
  json({
    ...opening(
      "Each flow: who takes part, the standards it uses and what each is to it, and how settled it is. The steps are on each flow's page and in its Markdown copy.",
    ),
    flows: flows.map((f) => ({
      slug: f.slug,
      url: at(`/flows/${f.slug}/`, site),
      title: f.title,
      short: f.short,
      group: f.group,
      human: f.human,
      tagline: f.tagline,
      summary: f.summary,
      rating: {
        level: f.maturity,
        provisional: rating(f)?.provisional ?? false,
        label: maturityLabel(f),
      },
      participants: f.participants.map((p) => ({
        id: p.id,
        label: p.label,
        ...(p.sub ? { sub: p.sub } : {}),
        role: p.role,
      })),
      standards: f.standards.map((id) => ({
        id,
        url: at(`/standards/${id}/`, site),
        ...(f.roles ? { role: f.roles[id] } : {}),
      })),
      basis: basisOf(f),
      ...(f.noBasis ? { noBasis: f.noBasis } : {}),
      related: f.related,
      ...(f.lesson ? { lesson: at(`/learn/${f.lesson}/`, site) } : {}),
      ...(implementationProfile(f.slug)
        ? { implementations: at(`/implementations/${f.slug}/`, site) }
        : {}),
    })),
  });
