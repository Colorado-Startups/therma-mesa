import { ANCHORS } from "./anchors";
import { aiClients, SAMPLE_ASKS, snippets } from "./ai/connect";
import { PLACEHOLDER_ART, REPO, SITE } from "./data/build";
import { DESCRIPTION, TAGLINE } from "./jsonld";
import { NAV_LINKS } from "./nav";
import { ORGS } from "./orgs";
import { CORRIDOR_PLACES, rankBadge, THERMA_MESA } from "./region";

export const twinPath = (href: string) => `${href}index.md`;
export const url = (path: string) => `${SITE}${path}`;

const item = (label: string, path: string, note?: string) =>
  `- [${label}](${url(path)})${note ? `: ${note}` : ""}`;

const footerLines = () => [
  "## Open data",
  "",
  item("Data manifest", "/data/index.json", "hashes and byte sizes for every dataset"),
  item("Regions sync", "/data/cs-regions.json", "Colorado Startups statewide regions payload"),
  item("Anchors", "/data/anchors.json", "Southwest Colorado geothermal, aerospace and ecosystem anchors"),
  item("Organisations", "/data/orgs.json", "startups, investors, resources and anchors"),
  item("Boundary loop", "/data/map.geojson", "Census road-traced GeoJSON polygon"),
  item("llms.txt", "/llms.txt", "site map for language models"),
  "",
  `Licence: CC0 1.0 for original content. Source: ${REPO}.`,
  "",
];

function homeTwin(): string[] {
  return [
    "# Therma Mesa",
    "",
    `> ${TAGLINE}`,
    "",
    DESCRIPTION,
    "",
    "## Region at a glance",
    "",
    `- Activity rank: ${rankBadge()} (score ${THERMA_MESA.activity.score}, as of ${THERMA_MESA.activity.asOf})`,
    `- Footprint: ${THERMA_MESA.geography.areaSqMi} sq mi (${THERMA_MESA.geography.vsSiliconValley}x Silicon Valley, ${THERMA_MESA.geography.spanMi} mi span)`,
    `- Core cities: ${THERMA_MESA.cities.join(", ")}`,
    `- Corridor places: ${CORRIDOR_PLACES.join(", ")}`,
    `- 4-way counts: ${THERMA_MESA.counts.startups} Startups, ${THERMA_MESA.counts.investors} Investors, ${THERMA_MESA.counts.events} Events, ${THERMA_MESA.counts.resources} Non-Investor Resources`,
    "",
    "## Pages",
    "",
    ...NAV_LINKS.map((l) => item(l.label, twinPath(l.href))),
    "",
    ...footerLines(),
  ];
}

function mapTwin(): string[] {
  return [
    "# Therma Mesa Map",
    "",
    `> Footprint and anchor corridor across ${CORRIDOR_PLACES.join(", ")}.`,
    "",
    `Area: ${THERMA_MESA.geography.areaSqMi} sq mi (${THERMA_MESA.geography.spanMi} mi span, ${THERMA_MESA.geography.vsSiliconValley}x Silicon Valley).`,
    `Boundary roads: ${THERMA_MESA.geography.roads.join(", ")}.`,
    "",
    "## Core and nearby towns",
    "",
    `- Core cities: ${THERMA_MESA.cities.join(", ")}`,
    `- Nearby towns: ${THERMA_MESA.nearby.join(", ")}`,
    "",
    "## Anchors with coordinates",
    "",
    ...ANCHORS.map((a) => `- **${a.name}** (${a.city}, ${a.corridor}): ${a.lat.toFixed(4)}, ${a.lon.toFixed(4)}`),
    "",
    ...footerLines(),
  ];
}

function directoryTwin(): string[] {
  return [
    "# Therma Mesa Directory",
    "",
    `> ${ORGS.length} verified organisations and energy anchors in Southwest Colorado.`,
    "",
    ...ORGS.map((o) => `- **${o.name}** (${o.kind}, ${o.city}): ${o.summary} [${o.website}](${o.website})`),
    "",
    ...footerLines(),
  ];
}

function sourcesTwin(): string[] {
  return [
    "# Sources and Attribution",
    "",
    "> Every figure, anchor, and artwork credit on thermamesa.co carries its primary source.",
    "",
    "## Hero artwork notice",
    "",
    `- Placeholder policy: ${PLACEHOLDER_ART.decision}`,
    `- Credit: ${PLACEHOLDER_ART.credit} ([Wikimedia Commons](${PLACEHOLDER_ART.sourceUrl}))`,
    "",
    "## Anchor citations",
    "",
    ...ANCHORS.flatMap((a) => a.sources.map((s) => `- ${a.name}: [${s.label}](${s.url}) (read ${s.read})`)),
    "",
    ...footerLines(),
  ];
}

function aboutTwin(): string[] {
  return [
    "# About Therma Mesa",
    "",
    `> ${DESCRIPTION}`,
    "",
    `Therma Mesa is tracked on [Colorado Startups Board #26](${THERMA_MESA.boardUrl ?? "https://github.com/orgs/Colorado-Startups/projects/26"}) and built jointly by Colorado Startups and Colorado Compute.`,
    "",
    ...footerLines(),
  ];
}

function aiTwin(): string[] {
  const s = snippets(SITE);
  const clients = aiClients(SITE);
  return [
    "# Connect Your AI to Therma Mesa",
    "",
    "> Free, keyless, read-only Streamable HTTP MCP server with 10 tools under CC0.",
    "",
    `- MCP endpoint: \`${s.mcp}\``,
    `- Server Card (SEP-2127): ${s.serverCard}`,
    `- AI Catalog: ${s.aiCatalog}`,
    `- API Catalog (RFC 9727): ${s.apiCatalog}`,
    "",
    "## Supported apps (7 clients)",
    "",
    ...clients.flatMap((c) => [
      `### ${c.name}`,
      "",
      ...(c.command ? ["```bash", c.command, "```", ""] : []),
      ...(c.configJson ? [`Config (${c.configPath}):`, "", "```json", c.configJson, "```", ""] : []),
      ...(c.steps ? c.steps.map((st, idx) => `${idx + 1}. ${st}`) : []),
      ...(c.steps ? [""] : []),
    ]),
    "## Prompts to try",
    "",
    ...SAMPLE_ASKS.map((q) => `- ${q}`),
    "",
    ...footerLines(),
  ];
}

export function twins(): Map<string, string> {
  const pages: [string, string[]][] = [
    ["/index.md", homeTwin()],
    ["/map/index.md", mapTwin()],
    ["/directory/index.md", directoryTwin()],
    ["/sources/index.md", sourcesTwin()],
    ["/about/index.md", aboutTwin()],
    ["/ai/index.md", aiTwin()],
  ];
  return new Map(pages.map(([path, lines]) => [path, lines.join("\n")]));
}
