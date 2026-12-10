import type { APIRoute } from "astro";
import { anchorsJson } from "../../lib/data/build";

export const GET: APIRoute = () =>
  new Response(anchorsJson(), { headers: { "Content-Type": "application/json; charset=utf-8" } });
