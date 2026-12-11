import { LICENSE, REPO, SITE } from "./data/build";
import { THERMA_MESA } from "./region";

export type Node = Record<string, unknown>;
const abs = (path: string) => new URL(path, SITE).href;

export const ORG_ID = `${SITE}/#org`;
export const WEBSITE_ID = `${SITE}/#website`;
export const PLACE_ID = `${SITE}/#region`;
export const TAGLINE = "Geothermal heat, aerospace, and mountain founders across Southwest Colorado.";
export const DESCRIPTION =
  "Therma Mesa is the Colorado Startups region for Durango, Bayfield, Ignacio, Florida Mesa, Animas Valley, San Juan Basin, and Pagosa Springs.";

const BUILT_BY: Node[] = [
  { "@type": "Organization", name: "Colorado Startups", url: "https://coloradostartups.org" },
  { "@type": "Organization", name: "Colorado Compute", url: "https://coloradoai.us" },
];

export function siteNodes(): Node[] {
  return [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "Therma Mesa",
      url: abs("/"),
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": ORG_ID },
      creator: BUILT_BY,
      license: LICENSE,
    },
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Therma Mesa",
      url: abs("/"),
      description: DESCRIPTION,
      slogan: TAGLINE,
      logo: abs("/art/therma-mesa-crest.png"),
      image: abs("/art/therma-mesa-social.jpg"),
      areaServed: { "@id": PLACE_ID },
      sameAs: [REPO, `https://coloradostartups.org${THERMA_MESA.url}`],
    },
    {
      "@type": "Place",
      "@id": PLACE_ID,
      name: "Therma Mesa region",
      description: THERMA_MESA.summary,
      address: { "@type": "PostalAddress", addressRegion: "CO", addressCountry: "US" },
      containsPlace: [...THERMA_MESA.cities, ...THERMA_MESA.nearby].map((name) => ({ "@type": "City", name })),
    },
  ];
}

export function dataCatalogNode(): Node {
  return {
    "@type": "DataCatalog",
    "@id": abs("/data/#catalog"),
    name: "Therma Mesa Open Data",
    url: abs("/data/index.json"),
    license: LICENSE,
    publisher: { "@id": ORG_ID },
    dataset: [
      { "@type": "Dataset", name: "Colorado Startups Regions Sync", url: abs("/data/cs-regions.json"), license: LICENSE },
      { "@type": "Dataset", name: "Therma Mesa Anchors", url: abs("/data/anchors.json"), license: LICENSE },
      { "@type": "Dataset", name: "Therma Mesa Organisations", url: abs("/data/orgs.json"), license: LICENSE },
    ],
  };
}

export function serialize(nodes: Node[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replaceAll("<", "\\u003c");
}
