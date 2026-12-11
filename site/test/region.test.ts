import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { ANCHORS } from "../src/lib/anchors";
import { aiClients } from "../src/lib/ai/connect";
import { anchorsJson, csRegionsJson, dataIndexJson, mapGeoJson, orgsJson } from "../src/lib/data/build";
import { ORGS } from "../src/lib/orgs";
import { ALL_REGIONS, fourWaySummary, rankBadge, THERMA_MESA, THERMA_MESA_LOOP } from "../src/lib/region";

describe("region data (cs-regions.json)", () => {
  it("loads therma-mesa dynamically from data/cs-regions.json", () => {
    expect(ALL_REGIONS.length).toBe(6);
    expect(THERMA_MESA.id).toBe("therma-mesa");
    expect(THERMA_MESA.cities).toEqual(["Durango", "Bayfield", "Ignacio"]);
    expect(rankBadge()).toBe(`#${THERMA_MESA.activity.rank} of ${THERMA_MESA.activity.totalRegions}`);
    expect(THERMA_MESA.geography.areaSqMi).toBe(98);
    expect(THERMA_MESA.geography.spanMi).toBe(21.8);
    expect(THERMA_MESA.geography.vsSiliconValley).toBe(1.03);
    expect(THERMA_MESA.geography.roads.length).toBe(8);
    expect(THERMA_MESA.geography.roads).toContain("CR 334");
    expect(THERMA_MESA.geography.roads).toContain("CO-151 and CO-172");
    expect(THERMA_MESA.nearby).toContain("Pagosa Springs");
    expect(THERMA_MESA_LOOP.geometry.coordinates[0].length).toBe(320);
    const counts = fourWaySummary();
    expect(counts).toEqual([
      { label: "Startups", count: THERMA_MESA.counts.startups },
      { label: "Investors", count: THERMA_MESA.counts.investors },
      { label: "Events", count: THERMA_MESA.counts.events },
      { label: "Non-Investor Resources", count: THERMA_MESA.counts.resources },
    ]);
  });

  it("includes required Durango and Southwest Colorado anchors and orgs", () => {
    const anchorIds = new Set(ANCHORS.map((a) => a.id));
    for (const expected of [
      "florida-mesa-geothermal",
      "pagosa-springs-geothermal-district",
      "agile-space-industries",
      "voormi",
      "king-energy",
      "bront-energy",
      "scape",
      "scape-invest",
      "fort-lewis-college",
      "southwest-colorado-sbdc",
      "telluride-venture-accelerator",
    ]) {
      expect(anchorIds.has(expected), `missing anchor ${expected}`).toBe(true);
    }
    expect(ORGS.length).toBe(ANCHORS.length);
  });

  it("builds accurate SHA-256 digests in /data/index.json", () => {
    const index = JSON.parse(dataIndexJson()) as { files: Array<{ path: string; bytes: number; sha256: string }> };
    const map = new Map<string, string>([
      ["/data/cs-regions.json", csRegionsJson()],
      ["/data/anchors.json", anchorsJson()],
      ["/data/orgs.json", orgsJson()],
      ["/data/map.geojson", mapGeoJson()],
    ]);
    expect(index.files.length).toBe(4);
    for (const entry of index.files) {
      const body = map.get(entry.path)!;
      expect(entry.bytes).toBe(Buffer.byteLength(body, "utf8"));
      expect(entry.sha256).toBe(createHash("sha256").update(body, "utf8").digest("hex"));
    }
  });

  it("exposes 7 AI clients including Antigravity", () => {
    const clients = aiClients("https://thermamesa.co");
    expect(clients.length).toBe(7);
    const agy = clients.find((c) => c.id === "antigravity");
    expect(agy?.command).toBe("agy mcp add --type http therma-mesa https://thermamesa.co/mcp");
    expect(agy?.configJson).toContain('"serverUrl": "https://thermamesa.co/mcp"');
  });
});
