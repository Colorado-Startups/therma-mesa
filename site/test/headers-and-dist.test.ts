import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROBOTS } from "../src/pages/robots.txt";
import { securityTxt } from "../src/pages/.well-known/security.txt";

const sitePath = (rel: string) => new URL(`../${rel}`, import.meta.url);
const read = (rel: string) => readFileSync(sitePath(rel), "utf8");

function parseHeaders(text: string): Map<string, Record<string, string>> {
  const rules = new Map<string, Record<string, string>>();
  let current: Record<string, string> | undefined;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = {};
      rules.set(line.trim(), current);
      continue;
    }
    const idx = line.indexOf(":");
    if (!current || idx < 0) throw new Error(`Invalid _headers line: ${line}`);
    current[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return rules;
}

describe("_headers and .well-known discovery", () => {
  it("sets noindex ONLY on workers.dev and configures security + discovery headers", () => {
    const rules = parseHeaders(read("public/_headers"));
    expect(rules.get("/*")?.["X-Robots-Tag"]).toBeUndefined();
    expect(rules.get("/*")?.["Strict-Transport-Security"]).toBe("max-age=31536000; includeSubDomains");
    expect(rules.get("https://therma-mesa-site.coloradostartups.workers.dev/*")).toEqual({
      "X-Robots-Tag": "noindex",
    });
    expect(rules.get("/.well-known/api-catalog")?.["Content-Type"]).toContain("application/linkset+json");
    expect(rules.get("/.well-known/mcp/server-card.json")?.["Content-Type"]).toContain("application/mcp-server-card+json");
    expect(rules.get("/.well-known/ai-catalog.json")?.["Content-Type"]).toContain("application/ai-catalog+json");
  });

  it("ships valid api-catalog, server-card.json, ai-catalog.json, robots.txt, and security.txt", () => {
    const apiCatalog = JSON.parse(read("public/.well-known/api-catalog"));
    expect(Array.isArray(apiCatalog.linkset)).toBe(true);
    expect(JSON.stringify(apiCatalog)).toContain("https://thermamesa.co/mcp");

    const card = JSON.parse(read("public/.well-known/mcp/server-card.json"));
    expect(card.remotes[0].url).toBe("https://thermamesa.co/mcp");
    expect(card.description.length).toBeLessThanOrEqual(100);

    const aiCatalog = JSON.parse(read("public/.well-known/ai-catalog.json"));
    expect(aiCatalog.specVersion).toBe("0.9");
    expect(aiCatalog.entries[0].url).toBe("https://thermamesa.co/.well-known/mcp/server-card.json");

    expect(ROBOTS).toContain("Sitemap: https://thermamesa.co/sitemap-index.xml");
    const sec = securityTxt(new Date("2026-12-10T00:00:00Z"));
    expect(sec).toContain("Canonical: https://thermamesa.co/.well-known/security.txt");
  });
});

describe("built dist/ routes and CSP hygiene", () => {
  it("emits every required route, zero inline scripts, zero em/en dashes, and 7-app /ai/ page", () => {
    const dist = sitePath("dist/");
    expect(existsSync(dist), "run npm run build first").toBe(true);

    const required = [
      "dist/index.html",
      "dist/map/index.html",
      "dist/directory/index.html",
      "dist/sources/index.html",
      "dist/about/index.html",
      "dist/ai/index.html",
      "dist/404.html",
      "dist/llms.txt",
      "dist/index.md",
      "dist/robots.txt",
      "dist/sitemap-index.xml",
      "dist/data/cs-regions.json",
      "dist/data/anchors.json",
      "dist/data/orgs.json",
      "dist/data/map.geojson",
      "dist/data/index.json",
      "dist/.well-known/api-catalog",
      "dist/.well-known/mcp/server-card.json",
      "dist/.well-known/ai-catalog.json",
      "dist/.well-known/security.txt",
    ];
    for (const rel of required) {
      expect(existsSync(sitePath(rel)), `missing built route ${rel}`).toBe(true);
    }

    const files = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter(
      (f) => f.endsWith(".html") || f.endsWith(".md") || f.endsWith(".txt") || f.endsWith(".json") || f.endsWith(".geojson"),
    );
    for (const f of files) {
      const content = readFileSync(new URL(f, dist), "utf8");
      expect(content.includes("\u2014"), `${f} contains em dash`).toBe(false);
      expect(content.includes("\u2013"), `${f} contains en dash`).toBe(false);
      if (f.endsWith(".html")) {
        const scripts = content.match(/<script\b[^>]*>/gi) ?? [];
        for (const s of scripts) {
          expect(s, f).toMatch(/\ssrc=|type="application\/ld\+json"/i);
        }
      }
    }

    const aiHtml = read("dist/ai/index.html");
    expect((aiHtml.match(/data-client-card="/g) ?? []).length).toBe(7);
    expect(aiHtml).toContain("agy mcp add --type http therma-mesa https://thermamesa.co/mcp");
    expect(aiHtml).toContain("serverUrl");
  });
});
