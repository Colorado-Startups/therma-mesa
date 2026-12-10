import type { APIRoute } from "astro";
import { dataIndexJson } from "../../lib/data/build";

export const GET: APIRoute = () =>
  new Response(dataIndexJson(), { headers: { "Content-Type": "application/json; charset=utf-8" } });
