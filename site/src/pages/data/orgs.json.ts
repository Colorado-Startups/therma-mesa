import type { APIRoute } from "astro";
import { orgsJson } from "../../lib/data/build";

export const GET: APIRoute = () =>
  new Response(orgsJson(), { headers: { "Content-Type": "application/json; charset=utf-8" } });
