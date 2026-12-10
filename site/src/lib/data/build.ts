import { createHash } from "node:crypto";
import { ANCHORS } from "../anchors";
import { ORGS } from "../orgs";
import { ALL_REGIONS, THERMA_MESA, THERMA_MESA_LOOP_COLLECTION } from "../region";

export const SITE = "https://thermamesa.co";
export const REPO = "https://github.com/Colorado-Startups/therma-mesa";
export const LICENSE = "https://creativecommons.org/publicdomain/zero/1.0/";

export const PLACEHOLDER_ART = {
  decision: "Decision #125 (optional refresh tracked in Brand #248)",
  credit: "Photo by Victoria Stauffenberg (NPS), public domain, edited",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Colorado_National_Monument_(2aca79f3-e118-4475-bb6a-2287365f3a16).jpg",
} as const;

export function csRegionsJson(): string {
  return JSON.stringify(ALL_REGIONS, null, 2) + "\n";
}

export function anchorsJson(): string {
  return (
    JSON.stringify(
      {
        region: THERMA_MESA.id,
        asOf: THERMA_MESA.activity.asOf,
        license: LICENSE,
        anchors: ANCHORS,
      },
      null,
      2,
    ) + "\n"
  );
}

export function orgsJson(): string {
  return (
    JSON.stringify(
      {
        region: THERMA_MESA.id,
        asOf: THERMA_MESA.activity.asOf,
        license: LICENSE,
        counts: THERMA_MESA.counts,
        orgs: ORGS,
      },
      null,
      2,
    ) + "\n"
  );
}

export function mapGeoJson(): string {
  return JSON.stringify(THERMA_MESA_LOOP_COLLECTION, null, 2) + "\n";
}

export function dataIndexJson(): string {
  const files = [
    { path: "/data/cs-regions.json", mediaType: "application/json", description: "Synced Colorado Startups regions payload", body: csRegionsJson() },
    { path: "/data/anchors.json", mediaType: "application/json", description: "Verified Southwest Colorado geothermal, aerospace, solar and ecosystem anchors", body: anchorsJson() },
    { path: "/data/orgs.json", mediaType: "application/json", description: "Regional startups, investors, non-investor resources and anchors directory", body: orgsJson() },
    { path: "/data/map.geojson", mediaType: "application/geo+json", description: `Exact Census road-traced Therma Mesa boundary loop polygon and city points (website@${THERMA_MESA_LOOP_COLLECTION.features[0].properties.source_commit.slice(0, 8)})`, body: mapGeoJson() },
  ].map(({ path, mediaType, description, body }) => ({
    path,
    url: `${SITE}${path}`,
    mediaType,
    description,
    bytes: Buffer.byteLength(body, "utf8"),
    sha256: createHash("sha256").update(body, "utf8").digest("hex"),
  }));

  return (
    JSON.stringify(
      {
        site: SITE,
        region: THERMA_MESA.id,
        asOf: THERMA_MESA.activity.asOf,
        license: LICENSE,
        files,
      },
      null,
      2,
    ) + "\n"
  );
}
