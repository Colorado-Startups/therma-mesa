import type { APIRoute } from "astro";
import { mapGeoJson } from "../../lib/data/build";

export const GET: APIRoute = () =>
  new Response(mapGeoJson(), { headers: { "Content-Type": "application/geo+json; charset=utf-8" } });
