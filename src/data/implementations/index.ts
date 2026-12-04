import { flows } from "../flows";
import { publishProfile, validateProfiles } from "./model.ts";
import { validateNames } from "./names.ts";
import { profiles } from "./records.ts";

validateProfiles(
  profiles,
  flows.map((flow) => flow.slug),
  Object.fromEntries(
    flows.map((flow) => [
      flow.slug,
      flow.participants.filter((p) => p.role !== "human").map((p) => p.id),
    ]),
  ),
);
export const implementationProfiles = profiles.map(publishProfile);
validateNames(
  implementationProfiles.flatMap((p) =>
    p.implementations.map((e) => e.product),
  ),
  implementationProfiles.flatMap((p) =>
    p.implementations.map((e) => e.organization),
  ),
);
export const implementationProfile = (slug: string) =>
  implementationProfiles.find((profile) => profile.slug === slug);
export * from "./model.ts";
export { entriesFor } from "./names.ts";
