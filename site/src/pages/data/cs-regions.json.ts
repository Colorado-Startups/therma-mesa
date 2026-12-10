import type { APIRoute } from "astro";
import { csRegionsJson } from "../../lib/data/build";

export const GET: APIRoute = () =>
  new Response(csRegionsJson(), { headers: { "Content-Type": "application/json; charset=utf-8" } });
