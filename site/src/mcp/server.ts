import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import type { Anchor, AnchorCategory } from "../lib/anchors";
import type { OrgKind, OrgRecord } from "../lib/orgs";
import type { LoopFeature, RegionEntry } from "../lib/region";

export const SERVER_NAME = "therma-mesa";
export const SERVER_VERSION = "1.0.0";
const MAX_ITEMS = 50;

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export interface DataFileIndex {
  path: string;
  url: string;
  mediaType: string;
  description: string;
  bytes: number;
  sha256: string;
}

export interface OpenData {
  regions: RegionEntry[];
  thermaMesa: RegionEntry | null;
  loopFeature: LoopFeature | null;
  anchors: Anchor[];
  orgs: OrgRecord[];
  indexFiles: DataFileIndex[];
  asOf: string;
}

const text = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
});

const missing = (what: string, tool: string) => ({
  ...text({ error: `No ${what} with that id. Use ${tool} to list valid ids.` }),
  isError: true,
});

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .match(/[\p{L}\p{N}]{2,}/gu) ?? [];

const ANCHOR_CATEGORIES = [
  "geothermal",
  "aerospace",
  "solar",
  "apparel",
  "accelerator",
  "education",
  "consulting",
] as const satisfies readonly AnchorCategory[];

const ORG_KINDS = ["startup", "investor", "resource", "anchor"] as const satisfies readonly OrgKind[];

const CORRIDOR_PLACES = [
  "Durango",
  "Bayfield",
  "Ignacio",
  "Florida Mesa",
  "Animas Valley",
  "San Juan Basin",
  "Pagosa Springs",
] as const;

const INSTRUCTIONS = [
  "Therma Mesa (thermamesa.co) is the Colorado Startups region for Durango, Bayfield, Ignacio, Florida Mesa, Animas Valley, San Juan Basin, and Pagosa Springs.",
  "This MCP server is stateless, keyless, and read-only over the site's CC0 open data.",
  "Every anchor and organisation includes verified source URLs and read dates. Always preserve citations.",
].join(" ");

const idSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100);
const limitSchema = z.number().int().min(1).max(MAX_ITEMS).optional();

export function buildServer(data: OpenData): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, title: "Therma Mesa", version: SERVER_VERSION },
    { instructions: INSTRUCTIONS, capabilities: { tools: { listChanged: false } } },
  );

  // 1. region_overview
  server.registerTool(
    "region_overview",
    {
      title: "Therma Mesa region overview",
      description:
        "Full overview of Therma Mesa from data/cs-regions.json: summary, rank (#5 of 6), 4-way counts, cities, nearby towns, footprint, and boundary roads.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      if (!data.thermaMesa) return { ...text({ error: "therma-mesa data unavailable" }), isError: true };
      return text({
        ...data.thermaMesa,
        corridorPlaces: CORRIDOR_PLACES,
        rankBadge: `#${data.thermaMesa.activity.rank} of ${data.thermaMesa.activity.totalRegions}`,
      });
    },
  );

  // 2. region_counts
  server.registerTool(
    "region_counts",
    {
      title: "Therma Mesa activity score and 4-way counts",
      description:
        "Returns the current activity rank, score, formula, asOf date, and 4-way counts (startups, investors, events, non-investor resources) from data/cs-regions.json.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      if (!data.thermaMesa) return { ...text({ error: "counts unavailable" }), isError: true };
      return text({
        id: data.thermaMesa.id,
        name: data.thermaMesa.name,
        rankBadge: `#${data.thermaMesa.activity.rank} of ${data.thermaMesa.activity.totalRegions}`,
        activity: data.thermaMesa.activity,
        counts: data.thermaMesa.counts,
      });
    },
  );

  // 3. region_geography
  server.registerTool(
    "region_geography",
    {
      title: "Therma Mesa geography and footprint",
      description:
        "Returns footprint area (sq mi), span (mi), Silicon Valley ratio, core cities, corridor places, nearby towns, and boundary roads.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      if (!data.thermaMesa) return { ...text({ error: "geography unavailable" }), isError: true };
      const ring = data.loopFeature?.geometry.coordinates[0] ?? [];
      const isClosed = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
      const vertexCount = isClosed ? ring.length - 1 : ring.length;
      let bbox: { minLon: number; maxLon: number; minLat: number; maxLat: number } | null = null;
      if (ring.length > 0) {
        let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
        for (const [lon, lat] of ring) {
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
        bbox = { minLon, maxLon, minLat, maxLat };
      }
      return text({
        id: data.thermaMesa.id,
        cities: data.thermaMesa.cities,
        corridorPlaces: CORRIDOR_PLACES,
        nearby: data.thermaMesa.nearby,
        geography: data.thermaMesa.geography,
        boundaryLoop: data.loopFeature
          ? {
              areaSqMi: data.loopFeature.properties.area_sq_mi,
              spanMi: data.loopFeature.properties.span_mi,
              vsSiliconValley: data.loopFeature.properties.vs_silicon_valley,
              roads: data.loopFeature.properties.roads,
              method: data.loopFeature.properties.method,
              note: data.loopFeature.properties.note,
              sourceCommit: data.loopFeature.properties.source_commit,
              vertexCount,
              bbox,
              cityPoints: data.loopFeature.properties.cityPoints,
              townPoints: data.loopFeature.properties.townPoints,
              coordinates: ring,
            }
          : null,
      });
    },
  );

  // 4. list_anchors
  server.registerTool(
    "list_anchors",
    {
      title: "List Southwest Colorado anchors",
      description:
        "List verified geothermal, aerospace, solar, apparel, accelerator, and university anchors in Therma Mesa, filtered by category or place.",
      inputSchema: z.object({
        category: z.enum(ANCHOR_CATEGORIES).optional().describe("Anchor category"),
        place: z.string().max(80).optional().describe("City or corridor name, such as Durango, Florida Mesa, or Pagosa Springs"),
        limit: limitSchema,
      }),
      annotations: READ_ONLY,
    },
    async ({ category, place, limit }) => {
      const p = place?.trim().toLowerCase();
      const hits = data.anchors.filter(
        (a) =>
          (!category || a.category === category) &&
          (!p || a.city.toLowerCase().includes(p) || a.corridor.toLowerCase().includes(p)),
      );
      return text({
        total: hits.length,
        anchors: hits.slice(0, limit ?? 20),
      });
    },
  );

  // 5. get_anchor
  server.registerTool(
    "get_anchor",
    {
      title: "Get one Therma Mesa anchor",
      description: "Full anchor record by id, including coordinates, summary, website, and verified source URLs.",
      inputSchema: z.object({
        id: idSchema.describe("Anchor id, e.g. 'florida-mesa-geothermal' or 'pagosa-springs-geothermal-district'"),
      }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const found = data.anchors.find((a) => a.id === id);
      return found ? text(found) : missing("anchor", "list_anchors");
    },
  );

  // 6. search_orgs
  server.registerTool(
    "search_orgs",
    {
      title: "Search Therma Mesa directory",
      description:
        "Search startups, investors, non-investor resources, and energy anchors in Therma Mesa by keyword, kind, or city.",
      inputSchema: z.object({
        query: z.string().max(200).optional().describe("Keyword query"),
        kind: z.enum(ORG_KINDS).optional().describe("startup, investor, resource, or anchor"),
        city: z.string().max(80).optional().describe("City name, e.g. Durango, Pagosa Springs, or Telluride"),
        limit: limitSchema,
      }),
      annotations: READ_ONLY,
    },
    async ({ query, kind, city, limit }) => {
      const q = [...new Set(words(query ?? ""))];
      const cityLower = city?.trim().toLowerCase();
      const hits = data.orgs
        .filter((o) => (!kind || o.kind === kind) && (!cityLower || o.city.toLowerCase() === cityLower))
        .map((o) => ({
          o,
          score: q.filter((w) =>
            words(`${o.name} ${o.sector} ${o.city} ${o.corridor} ${o.summary}`).some((x) => x.startsWith(w)),
          ).length,
        }))
        .filter((h) => q.length === 0 || h.score > 0)
        .sort((a, b) => b.score - a.score || a.o.id.localeCompare(b.o.id));
      return text({
        total: hits.length,
        orgs: hits.slice(0, limit ?? 20).map((h) => h.o),
      });
    },
  );

  // 7. get_org
  server.registerTool(
    "get_org",
    {
      title: "Get one Therma Mesa organisation",
      description: "Full directory record for one startup, investor, resource, or anchor by id.",
      inputSchema: z.object({
        id: idSchema.describe("Organisation id, e.g. 'agile-space-industries', 'voormi', 'scape', 'king-energy', 'bront-energy'"),
      }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const found = data.orgs.find((o) => o.id === id);
      return found ? text(found) : missing("organisation", "search_orgs");
    },
  );

  // 8. list_cities
  server.registerTool(
    "list_cities",
    {
      title: "List Therma Mesa cities and corridors",
      description:
        "List core cities, Southwest Colorado corridor places, and nearby towns with counts of listed organisations and anchors in each.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      const byPlace = new Map<string, number>();
      for (const o of data.orgs) {
        for (const place of new Set([o.city, o.corridor].filter(Boolean))) {
          byPlace.set(place, (byPlace.get(place) ?? 0) + 1);
        }
      }
      return text({
        coreCities: (data.thermaMesa?.cities ?? ["Durango", "Bayfield", "Ignacio"]).map((name) => ({
          name,
          listedCount: byPlace.get(name) ?? 0,
        })),
        corridorPlaces: CORRIDOR_PLACES,
        corridorCounts: CORRIDOR_PLACES.map((name) => ({
          name,
          listedCount: byPlace.get(name) ?? 0,
        })),
        nearby: (data.thermaMesa?.nearby ?? []).map((name) => ({
          name,
          listedCount: byPlace.get(name) ?? 0,
        })),
      });
    },
  );

  // 9. compare_regions
  server.registerTool(
    "compare_regions",
    {
      title: "Compare all 6 Colorado Startups regions",
      description:
        "Compare Therma Mesa against all six Colorado Startups regions by activity rank, score, 4-way counts, and footprint area.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      const ranked = [...data.regions]
        .sort((a, b) => a.activity.rank - b.activity.rank)
        .map((r) => ({
          id: r.id,
          name: r.name,
          rank: r.activity.rank,
          score: r.activity.score,
          areaSqMi: r.geography.areaSqMi,
          cities: r.cities,
          counts: r.counts,
          isThermaMesa: r.id === "therma-mesa",
        }));
      return text({
        totalRegions: ranked.length,
        asOf: data.asOf,
        regions: ranked,
      });
    },
  );

  // 10. list_sources
  server.registerTool(
    "list_sources",
    {
      title: "List Therma Mesa open data and citations",
      description:
        "List open-data JSON datasets (with SHA-256 digests) and primary source citations for every anchor and organisation.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      const citations = data.anchors.flatMap((a) =>
        a.sources.map((s) => ({
          anchorId: a.id,
          anchorName: a.name,
          ...s,
        })),
      );
      return text({
        asOf: data.asOf,
        datasets: data.indexFiles,
        artworkNotice: {
          decision: "Decision #125 placeholder (optional refresh tracked in Brand #248)",
          credit: "Photo by Victoria Stauffenberg (NPS), public domain, edited",
          sourceUrl:
            "https://commons.wikimedia.org/wiki/File:Colorado_National_Monument_(2aca79f3-e118-4475-bb6a-2287365f3a16).jpg",
        },
        citations,
      });
    },
  );

  return server;
}
