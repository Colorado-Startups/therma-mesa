import {
  createMcpHandler,
  localhostAllowedHostnames,
  originValidationResponse,
} from "@modelcontextprotocol/server";
import { buildServer, type OpenData } from "./mcp/server";

export interface Assets {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS?: Assets;
}

const SITE_HOSTS = ["thermamesa.co", "www.thermamesa.co"];
const EMPTY: OpenData = {
  regions: [],
  thermaMesa: null,
  loopFeature: null,
  anchors: [],
  orgs: [],
  indexFiles: [],
  asOf: "",
};

let cached: Promise<OpenData> | null = null;

async function readJson(assets: Assets, path: string): Promise<any> {
  const res = await assets.fetch(new Request(`https://assets.invalid${path}`));
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

export function loadData(assets: Assets | undefined): Promise<OpenData> {
  if (!assets) return Promise.resolve(EMPTY);
  cached ??= Promise.all([
    readJson(assets, "/data/cs-regions.json"),
    readJson(assets, "/data/anchors.json"),
    readJson(assets, "/data/orgs.json"),
    readJson(assets, "/data/index.json"),
    readJson(assets, "/data/map.geojson").catch(() => null),
  ])
    .then(([regions, anchorsDoc, orgsDoc, indexDoc, mapDoc]) => {
      if (!Array.isArray(regions) || !Array.isArray(anchorsDoc?.anchors) || !Array.isArray(orgsDoc?.orgs)) {
        throw new Error("/data/: unexpected shape");
      }
      const thermaMesa = regions.find((r: any) => r?.id === "therma-mesa") ?? null;
      const loopFeature = Array.isArray(mapDoc?.features) ? (mapDoc.features[0] ?? null) : null;
      return {
        regions,
        thermaMesa,
        loopFeature,
        anchors: anchorsDoc.anchors,
        orgs: orgsDoc.orgs,
        indexFiles: Array.isArray(indexDoc?.files) ? indexDoc.files : [],
        asOf: String(thermaMesa?.activity?.asOf ?? anchorsDoc?.asOf ?? ""),
      };
    })
    .catch((err: unknown) => {
      console.error(JSON.stringify({ msg: "mcp: open data unavailable", err: String(err) }));
      cached = null;
      return EMPTY;
    });
  return cached;
}

export function resetDataCache(): void {
  cached = null;
}

export const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Cache-Control": "no-store",
};

export function withSecurityHeaders(res: Response, hostname: string): Response {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  if (hostname.toLowerCase().endsWith(".workers.dev")) {
    headers.set("X-Robots-Tag", "noindex");
  } else {
    headers.delete("X-Robots-Tag");
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

function isAllowedHost(host: string): boolean {
  const lower = host.toLowerCase();
  return (
    SITE_HOSTS.includes(lower) ||
    localhostAllowedHostnames().includes(lower) ||
    lower.endsWith(".workers.dev")
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response(null, { status: 404 });
    }

    const host = url.hostname;
    if (!isAllowedHost(host)) {
      return withSecurityHeaders(
        Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Host not allowed" } }, { status: 403 }),
        host,
      );
    }

    const rejected = originValidationResponse(request, [...SITE_HOSTS, host, ...localhostAllowedHostnames()]);
    if (rejected) {
      return withSecurityHeaders(rejected, host);
    }

    if (request.method === "GET") {
      const accept = request.headers.get("accept") ?? "";
      if (accept.includes("text/html")) {
        return withSecurityHeaders(
          new Response(null, { status: 303, headers: { Location: "/ai/" } }),
          host,
        );
      }
      return withSecurityHeaders(
        Response.json(
          { jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed. Use POST for stateless MCP." } },
          { status: 405, headers: { Allow: "POST" } },
        ),
        host,
      );
    }

    if (request.method === "DELETE") {
      return withSecurityHeaders(
        Response.json(
          { jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed." } },
          { status: 405, headers: { Allow: "POST" } },
        ),
        host,
      );
    }

    try {
      const data = await loadData(env.ASSETS);
      const res = await createMcpHandler(() => buildServer(data), {
        legacy: "stateless",
        responseMode: "json",
        maxRequestBodySize: 64 * 1024,
        onerror: (err) => console.error(JSON.stringify({ msg: "mcp", err: err.message })),
      }).fetch(request);
      return withSecurityHeaders(res, host);
    } catch (err) {
      console.error(JSON.stringify({ msg: "mcp failed", err: String(err) }));
      return withSecurityHeaders(
        Response.json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "unavailable" } }, { status: 503 }),
        host,
      );
    }
  },
};
