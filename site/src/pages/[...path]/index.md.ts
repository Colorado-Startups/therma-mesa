import type { APIRoute } from "astro";
import { twins } from "../../lib/twins";

const built = twins();
const param = (path: string) => path.replace(/^\/|\/?index\.md$/g, "") || undefined;

export const getStaticPaths = () =>
  [...built.keys()].map((path) => ({
    params: { path: param(path) },
  }));

export const GET: APIRoute = ({ params }) => {
  const key = `/${params.path ? `${params.path}/` : ""}index.md`;
  const body = built.get(key);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
