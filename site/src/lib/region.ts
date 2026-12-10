import { z } from "zod";
import rawRegions from "../../../data/cs-regions.json";

const RegionEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  url: z.string(),
  cities: z.array(z.string()),
  nearby: z.array(z.string()),
  resources: z.array(z.string()),
  siteUrl: z.string().optional(),
  repoUrl: z.string().optional(),
  boardUrl: z.string().optional(),
  mcpUrl: z.string().optional(),
  counts: z.object({
    startups: z.number(),
    investors: z.number(),
    events: z.number(),
    resources: z.number(),
  }),
  activity: z.object({
    score: z.number(),
    rank: z.number(),
    totalRegions: z.number(),
    formula: z.string(),
    asOf: z.string(),
  }),
  geography: z.object({
    areaSqMi: z.number(),
    spanMi: z.number(),
    vsSiliconValley: z.number(),
    roads: z.array(z.string()),
  }),
});

export type RegionEntry = z.infer<typeof RegionEntrySchema>;

export const ALL_REGIONS: RegionEntry[] = z.array(RegionEntrySchema).min(1).parse(rawRegions);

const found = ALL_REGIONS.find((r) => r.id === "therma-mesa");
if (!found) {
  throw new Error("therma-mesa entry missing from data/cs-regions.json");
}

export const THERMA_MESA: RegionEntry = found;

export const CORRIDOR_PLACES = [
  "Durango",
  "Florida Mesa",
  "Animas Valley",
  "San Juan Basin",
  "Pagosa Springs",
  "Bayfield",
] as const;

export function rankBadge(region: RegionEntry = THERMA_MESA): string {
  return `#${region.activity.rank} of ${region.activity.totalRegions}`;
}

export function fourWaySummary(region: RegionEntry = THERMA_MESA) {
  return [
    { label: "Startups", count: region.counts.startups },
    { label: "Investors", count: region.counts.investors },
    { label: "Events", count: region.counts.events },
    { label: "Non-Investor Resources", count: region.counts.resources },
  ] as const;
}
