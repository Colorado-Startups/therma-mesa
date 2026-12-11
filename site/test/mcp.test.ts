import { beforeEach, describe, expect, it } from "vitest";
import { anchorsJson, csRegionsJson, dataIndexJson, mapGeoJson, orgsJson } from "../src/lib/data/build";
import worker, { resetDataCache, type Env } from "../src/worker";

const DATA_BODIES: Record<string, string> = {
  "/data/cs-regions.json": csRegionsJson(),
  "/data/anchors.json": anchorsJson(),
  "/data/orgs.json": orgsJson(),
  "/data/index.json": dataIndexJson(),
  "/data/map.geojson": mapGeoJson(),
};

const env: Env = {
  ASSETS: {
    async fetch(req: Request): Promise<Response> {
      const path = new URL(req.url).pathname;
      const body = DATA_BODIES[path];
      if (!body) return new Response("Not found", { status: 404 });
      return new Response(body, { status: 200, headers: { "Content-Type": "application/json" } });
    },
  },
};

async function readRpc(res: Response): Promise<any> {
  const txt = await res.text();
  if (txt.trimStart().startsWith("{")) return JSON.parse(txt);
  const data = txt
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .join("");
  return JSON.parse(data);
}

function mcpPost(body: unknown, url = "https://thermamesa.co/mcp", extraHeaders: Record<string, string> = {}) {
  return worker.fetch(
    new Request(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...extraHeaders,
      },
      body: JSON.stringify(body),
    }),
    env,
  );
}

describe("Worker /mcp endpoint", () => {
  beforeEach(() => {
    resetDataCache();
  });

  it("handles initialize and lists 10 read-only MCP tools", async () => {
    const initRes = await mcpPost({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "vitest", version: "1.0.0" },
      },
    });
    expect(initRes.status).toBe(200);
    const initJson = await readRpc(initRes);
    expect(initJson.result.serverInfo.name).toBe("therma-mesa");

    const listRes = await mcpPost({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
    expect(listRes.status).toBe(200);
    const listJson = await readRpc(listRes);
    expect(listJson.result.tools.length).toBe(10);
    for (const tool of listJson.result.tools) {
      expect(tool.annotations).toEqual({
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
    }
  });

  it("executes all 10 read-only tools via tools/call", async () => {
    const calls: Array<[string, Record<string, unknown>, (parsed: any) => void]> = [
      ["region_overview", {}, (d) => expect(d.id).toBe("therma-mesa")],
      ["region_counts", {}, (d) => expect(d.rankBadge).toMatch(/^#\d+ of \d+$/)],
      ["region_geography", {}, (d) => {
        expect(d.cities).toEqual(["Durango", "Bayfield", "Ignacio"]);
        expect(d.nearby).toContain("Pagosa Springs");
        expect(d.geography.areaSqMi).toBe(98);
        expect(d.geography.vsSiliconValley).toBe(1.03);
        expect(d.geography.roads.length).toBe(8);
        expect(d.boundaryLoop.vertexCount).toBe(319);
        expect(d.boundaryLoop.coordinates.length).toBe(320);
      }],
      ["list_anchors", { category: "geothermal" }, (d) => expect(d.total).toBeGreaterThanOrEqual(2)],
      ["get_anchor", { id: "florida-mesa-geothermal" }, (d) => expect(d.corridor).toBe("Florida Mesa")],
      ["search_orgs", { query: "Durango" }, (d) => expect(d.total).toBeGreaterThanOrEqual(5)],
      ["get_org", { id: "agile-space-industries" }, (d) => expect(d.city).toBe("Durango")],
      ["list_cities", {}, (d) => {
        expect(d.corridorPlaces).toContain("Pagosa Springs");
        const floridaMesa = d.corridorCounts.find((c: { name: string }) => c.name === "Florida Mesa");
        expect(floridaMesa?.listedCount).toBeGreaterThanOrEqual(1);
      }],
      ["compare_regions", {}, (d) => expect(d.totalRegions).toBe(6)],
      ["list_sources", {}, (d) => expect(d.datasets.length).toBe(4)],
    ];

    let reqId = 10;
    for (const [name, args, check] of calls) {
      const res = await mcpPost({
        jsonrpc: "2.0",
        id: reqId++,
        method: "tools/call",
        params: { name, arguments: args },
      });
      expect(res.status, name).toBe(200);
      const json = await readRpc(res);
      expect(json.result.isError, name).not.toBe(true);
      check(JSON.parse(json.result.content[0].text));
    }

    const miss = await mcpPost({
      jsonrpc: "2.0",
      id: 99,
      method: "tools/call",
      params: { name: "get_org", arguments: { id: "missing-id" } },
    });
    const missJson = await readRpc(miss);
    expect(missJson.result.isError).toBe(true);
  });

  it("returns 405 + Allow: POST for non-HTML GET and 303 -> /ai/ for HTML GET", async () => {
    const nonHtml = await worker.fetch(
      new Request("https://thermamesa.co/mcp", {
        method: "GET",
        headers: { Accept: "application/json" },
      }),
      env,
    );
    expect(nonHtml.status).toBe(405);
    expect(nonHtml.headers.get("Allow")).toBe("POST");

    const html = await worker.fetch(
      new Request("https://thermamesa.co/mcp", {
        method: "GET",
        headers: { Accept: "text/html,application/xhtml+xml" },
      }),
      env,
    );
    expect(html.status).toBe(303);
    expect(html.headers.get("Location")).toBe("/ai/");
  });

  it("rejects bad Origin and bad Host with 403", async () => {
    const badOrigin = await mcpPost(
      { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
      "https://thermamesa.co/mcp",
      { Origin: "https://evil.example" },
    );
    expect(badOrigin.status).toBe(403);

    const badHost = await mcpPost(
      { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
      "https://evil.example/mcp",
    );
    expect(badHost.status).toBe(403);
  });

  it("sets security headers and adds X-Robots-Tag: noindex ONLY on *.workers.dev", async () => {
    const prod = await mcpPost(
      { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
      "https://thermamesa.co/mcp",
    );
    expect(prod.headers.get("Strict-Transport-Security")).toBe("max-age=31536000; includeSubDomains");
    expect(prod.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(prod.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(prod.headers.get("X-Robots-Tag")).toBeNull();

    const preview = await mcpPost(
      { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
      "https://therma-mesa-site.coloradostartups.workers.dev/mcp",
    );
    expect(preview.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(preview.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});
