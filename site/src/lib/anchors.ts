export interface SourceRef {
  label: string;
  url: string;
  read: string;
}

export type AnchorCategory =
  | "geothermal"
  | "aerospace"
  | "solar"
  | "apparel"
  | "accelerator"
  | "education"
  | "consulting";

export interface Anchor {
  id: string;
  name: string;
  category: AnchorCategory;
  city: string;
  corridor: string;
  lat: number;
  lon: number;
  summary: string;
  website: string;
  sources: SourceRef[];
}

export const ANCHORS: Anchor[] = [
  {
    id: "florida-mesa-geothermal",
    name: "Florida Mesa Enhanced Geothermal Project (SIMCOE LLC)",
    category: "geothermal",
    city: "Durango",
    corridor: "Florida Mesa",
    lat: 37.21,
    lon: -107.76,
    summary:
      "Enhanced geothermal system exploration on Florida Mesa in La Plata County by SIMCOE LLC, backed by a $1M Colorado Energy Office GETCO tax credit reservation supporting up to 20 MW of geothermal electricity and a $1M exploration grant.",
    website: "https://energyoffice.colorado.gov/press-releases/polis-administration-awards-14.4-million-to-support-nation-leading-efforts-in",
    sources: [
      {
        label: "Colorado Energy Office press release (GETCO tax credit reservation)",
        url: "https://energyoffice.colorado.gov/press-releases/polis-administration-awards-14.4-million-to-support-nation-leading-efforts-in",
        read: "2026-12-10",
      },
      {
        label: "Colorado Energy Office Geothermal Incentive Awards",
        url: "https://kiowacountypress.net/content/colorado-awards-77-million-grants-geothermal-energy",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "pagosa-springs-geothermal-district",
    name: "Pagosa Springs Geothermal Heating District",
    category: "geothermal",
    city: "Pagosa Springs",
    corridor: "San Juan Basin",
    lat: 37.2694,
    lon: -107.0098,
    summary:
      "Municipal geothermal district heating system in Pagosa Springs built between 1979 and 1984 with U.S. Department of Energy support, distributing moderate-temperature geothermal heat (~140 F) to schools, civic buildings, and local businesses.",
    website: "https://www.pagosasprings.co.gov",
    sources: [
      {
        label: "U.S. DOE OSTI Final Report: Pagosa Springs Geothermal District Heating System",
        url: "https://www.osti.gov/biblio/6223938",
        read: "2026-12-10",
      },
      {
        label: "Town of Pagosa Springs",
        url: "https://www.pagosasprings.co.gov",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "agile-space-industries",
    name: "Agile Space Industries",
    category: "aerospace",
    city: "Durango",
    corridor: "Durango",
    lat: 37.2753,
    lon: -107.8801,
    summary:
      "Founded in 2009 in Durango. Designs, additively manufactures, and hot-fire tests rocket engines and thrusters for spacecraft and in-space propulsion.",
    website: "https://agilespaceindustries.com",
    sources: [
      {
        label: "Agile Space Industries",
        url: "https://agilespaceindustries.com/contact",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Companies data",
        url: "https://coloradostartups.org/data/companies.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "voormi",
    name: "Voormi",
    category: "apparel",
    city: "Pagosa Springs",
    corridor: "Pagosa Springs",
    lat: 37.267,
    lon: -107.01,
    summary:
      "Pagosa Springs performance apparel maker producing technical wool textiles and sensor-equipped clothing sold online and through regional stores.",
    website: "https://voormi.com",
    sources: [
      {
        label: "Voormi",
        url: "https://voormi.com/",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Companies data",
        url: "https://coloradostartups.org/data/companies.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "king-energy",
    name: "King Energy",
    category: "solar",
    city: "Durango",
    corridor: "Animas Valley",
    lat: 37.2735,
    lon: -107.8812,
    summary:
      "Headquartered in Durango (founded 2020). Develops, owns, and operates multi-tenant commercial solar and battery installations with enterprise billing software.",
    website: "https://kingenergy.com",
    sources: [
      {
        label: "King Energy",
        url: "https://kingenergy.com",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "bront-energy",
    name: "Bront Energy",
    category: "geothermal",
    city: "Durango",
    corridor: "Durango",
    lat: 37.271,
    lon: -107.878,
    summary:
      "Durango energy company (founded 2025) focused on modular Enhanced Geothermal Systems (EGS) for 24/7 baseload electricity.",
    website: "https://brontenergy.com",
    sources: [
      {
        label: "Bront Energy",
        url: "https://brontenergy.com",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "scape",
    name: "SCAPE (Southwest Colorado Accelerator Program for Entrepreneurs)",
    category: "accelerator",
    city: "Durango",
    corridor: "Durango",
    lat: 37.276,
    lon: -107.876,
    summary:
      "Durango accelerator and mentoring program helping high-growth Southwest Colorado companies scale and raise regional capital.",
    website: "https://www.goscape.org/",
    sources: [
      {
        label: "SCAPE",
        url: "https://www.goscape.org/",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Resources data",
        url: "https://coloradostartups.org/data/resources.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "scape-invest",
    name: "SCAPE Invest",
    category: "accelerator",
    city: "Durango",
    corridor: "Durango",
    lat: 37.276,
    lon: -107.876,
    summary:
      "The seed-stage investment arm of SCAPE in Durango, funding companies that complete its Southwest Colorado accelerator cohorts.",
    website: "https://www.goscape.org/invest",
    sources: [
      {
        label: "SCAPE Invest",
        url: "https://www.goscape.org/invest",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Investors data",
        url: "https://coloradostartups.org/data/investors.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "fort-lewis-college",
    name: "Fort Lewis College",
    category: "education",
    city: "Durango",
    corridor: "Durango",
    lat: 37.2747,
    lon: -107.8692,
    summary:
      "Durango's public liberal arts college (~3,500 students) and home to the Colorado Center for AI at Fort Lewis College.",
    website: "https://www.fortlewis.edu",
    sources: [
      {
        label: "Fort Lewis College",
        url: "https://www.fortlewis.edu",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Resources data",
        url: "https://coloradostartups.org/data/resources.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "southwest-colorado-sbdc",
    name: "Southwest Colorado SBDC",
    category: "consulting",
    city: "Durango",
    corridor: "Durango",
    lat: 37.2742,
    lon: -107.871,
    summary:
      "No-cost business consulting, capital readiness coaching, and founder training across Southwest Colorado as part of the Colorado SBDC network.",
    website: "https://www.coloradosbdc.org/centers/southwest-colorado-sbdc",
    sources: [
      {
        label: "Southwest Colorado SBDC",
        url: "https://www.coloradosbdc.org/centers/southwest-colorado-sbdc",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "telluride-venture-accelerator",
    name: "Telluride Venture Accelerator",
    category: "accelerator",
    city: "Telluride",
    corridor: "San Juan Basin",
    lat: 37.9375,
    lon: -107.8123,
    summary:
      "Southwest Colorado accelerator network connecting mountain and regional founders to mentors and seed-stage capital.",
    website: "https://tellurideventurenetwork.com/",
    sources: [
      {
        label: "Telluride Venture Network",
        url: "https://tellurideventurenetwork.com/",
        read: "2026-12-10",
      },
      {
        label: "Colorado Startups Investors data",
        url: "https://coloradostartups.org/data/investors.json",
        read: "2026-12-10",
      },
    ],
  },
  {
    id: "ewing-school",
    name: "Ewing School",
    category: "consulting",
    city: "Durango",
    corridor: "Durango",
    lat: 37.272,
    lon: -107.882,
    summary:
      "Durango public speaking and executive communication coaching for founders, leaders, and technical teams.",
    website: "https://ewingschool.com/",
    sources: [
      {
        label: "Ewing School",
        url: "https://ewingschool.com/",
        read: "2026-12-10",
      },
    ],
  },
];
