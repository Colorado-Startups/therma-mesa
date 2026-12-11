import { z } from "zod";
import rawRegions from "../../../data/cs-regions.json";
import rawLoopGeoJson from "../../../data/therma-mesa-loop.geojson?raw";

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

const GeoPointSchema = z.object({
  name: z.string(),
  lon: z.number(),
  lat: z.number(),
});

const LoopFeatureCollectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z
    .array(
      z.object({
        type: z.literal("Feature"),
        id: z.string(),
        properties: z.object({
          id: z.literal("therma-mesa"),
          name: z.string(),
          cities: z.array(z.string()),
          towns: z.array(z.string()),
          cityPoints: z.array(GeoPointSchema),
          townPoints: z.array(GeoPointSchema),
          roads: z.array(z.string()),
          area_sq_mi: z.number(),
          span_mi: z.number(),
          vs_silicon_valley: z.number(),
          method: z.string(),
          note: z.string(),
          source_commit: z.string(),
        }),
        geometry: z.object({
          type: z.literal("Polygon"),
          coordinates: z.array(z.array(z.tuple([z.number(), z.number()]))).min(1),
        }),
      }),
    )
    .min(1),
});

export type RegionEntry = z.infer<typeof RegionEntrySchema>;
export type LoopGeoJson = z.infer<typeof LoopFeatureCollectionSchema>;
export type LoopFeature = LoopGeoJson["features"][number];

export const ALL_REGIONS: RegionEntry[] = z.array(RegionEntrySchema).min(1).parse(rawRegions);

const found = ALL_REGIONS.find((r) => r.id === "therma-mesa");
if (!found) {
  throw new Error("therma-mesa entry missing from data/cs-regions.json");
}

export const THERMA_MESA: RegionEntry = found;
export const THERMA_MESA_LOOP_COLLECTION: LoopGeoJson = LoopFeatureCollectionSchema.parse(JSON.parse(rawLoopGeoJson));
export const THERMA_MESA_LOOP: LoopFeature = THERMA_MESA_LOOP_COLLECTION.features[0];

export function loopBounds(ring: ReadonlyArray<readonly [number, number]> = THERMA_MESA_LOOP.geometry.coordinates[0]) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of ring) {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, maxLon, minLat, maxLat };
}

export const CORRIDOR_PLACES = [
  "Durango",
  "Bayfield",
  "Ignacio",
  "Florida Mesa",
  "Animas Valley",
  "San Juan Basin",
  "Pagosa Springs",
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
