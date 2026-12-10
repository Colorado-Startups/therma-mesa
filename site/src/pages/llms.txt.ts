import type { APIRoute } from "astro";
import { LICENSE, REPO } from "../lib/data/build";
import { NAV_LINKS } from "../lib/nav";
import { CORRIDOR_PLACES, rankBadge, THERMA_MESA } from "../lib/region";
import { twinPath, url } from "../lib/twins";

const link = (label: string, href: string, note: string) => `- [${label}](${href}): ${note}`;

export function llmsTxt(): string {
  const pages = [{ href: "/", label: "Home" }, ...NAV_LINKS].map((p) =>
    link(p.label, url(twinPath(p.href)), `Markdown twin of ${url(p.href)}`),
  );

  const openData = [
    link("index.json", url("/data/index.json"), "application/json, data manifest with SHA-256 checksums"),
    link("cs-regions.json", url("/data/cs-regions.json"), "application/json, Colorado Startups statewide regions payload"),
    link("anchors.json", url("/data/anchors.json"), "application/json, verified Southwest Colorado anchors"),
    link("orgs.json", url("/data/orgs.json"), "application/json, regional startups, investors, resources and anchors"),
    link("map.geojson", url("/data/map.geojson"), "application/geo+json, Census road-traced Therma Mesa boundary loop"),
  ];

  const tools = [
    link("MCP server", url("/mcp"), "Stateless Streamable HTTP MCP server (10 read-only tools)"),
    link("MCP server card", url("/.well-known/mcp/server-card.json"), "SEP-2127 server metadata"),
    link("AI catalog", url("/.well-known/ai-catalog.json"), "AI discovery catalog"),
    link("API catalog", url("/.well-known/api-catalog"), "RFC 9727 linkset"),
  ];

  const optional = [
    link("Source repository", REPO, "GitHub repository and daily data sync workflow"),
    link("Colorado Startups region", `https://coloradostartups.org${THERMA_MESA.url}`, "Upstream region profile"),
    link("CC0 1.0 licence", LICENSE, "Public domain dedication for original content"),
  ];

  return [
    "# Therma Mesa",
    "",
    `> Colorado Startups region for ${CORRIDOR_PLACES.join(", ")} (Rank ${rankBadge()}, ${THERMA_MESA.geography.areaSqMi} sq mi, ${THERMA_MESA.counts.startups} Startups, ${THERMA_MESA.counts.investors} Investors, ${THERMA_MESA.counts.events} Events, ${THERMA_MESA.counts.resources} Non-Investor Resources).`,
    "",
    "## Pages",
    "",
    ...pages,
    "",
    "## Open data",
    "",
    ...openData,
    "",
    "## Tools",
    "",
    ...tools,
    "",
    "## Optional",
    "",
    ...optional,
    "",
  ].join("\n");
}

export const GET: APIRoute = () =>
  new Response(llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
