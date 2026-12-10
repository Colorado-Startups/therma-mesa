import { ANCHORS, type SourceRef } from "./anchors";

export type OrgKind = "startup" | "investor" | "resource" | "anchor";

export interface OrgRecord {
  id: string;
  name: string;
  kind: OrgKind;
  sector: string;
  city: string;
  corridor: string;
  summary: string;
  website: string;
  csListed: boolean;
  sources: SourceRef[];
}

const KIND_OF_ANCHOR: Record<string, { kind: OrgKind; sector: string; csListed: boolean }> = {
  "agile-space-industries": { kind: "startup", sector: "Space and aerospace", csListed: true },
  voormi: { kind: "startup", sector: "Consumer and technical apparel", csListed: true },
  "king-energy": { kind: "startup", sector: "Commercial solar and batteries", csListed: false },
  "bront-energy": { kind: "startup", sector: "Enhanced geothermal systems", csListed: false },
  "scape-invest": { kind: "investor", sector: "Seed accelerator capital", csListed: true },
  "telluride-venture-accelerator": { kind: "investor", sector: "Seed accelerator network", csListed: true },
  scape: { kind: "resource", sector: "Accelerator and mentoring", csListed: true },
  "fort-lewis-college": { kind: "resource", sector: "Higher education and AI", csListed: true },
  "southwest-colorado-sbdc": { kind: "resource", sector: "Founder consulting", csListed: true },
  "ewing-school": { kind: "resource", sector: "Leadership coaching", csListed: true },
  "florida-mesa-geothermal": { kind: "anchor", sector: "Enhanced geothermal project", csListed: false },
  "pagosa-springs-geothermal-district": { kind: "anchor", sector: "Municipal geothermal district", csListed: false },
};

export const ORGS: OrgRecord[] = ANCHORS.map((a) => {
  const meta = KIND_OF_ANCHOR[a.id] ?? { kind: "anchor" as OrgKind, sector: a.category, csListed: false };
  return {
    id: a.id,
    name: a.name,
    kind: meta.kind,
    sector: meta.sector,
    city: a.city,
    corridor: a.corridor,
    summary: a.summary,
    website: a.website,
    csListed: meta.csListed,
    sources: a.sources,
  };
});
