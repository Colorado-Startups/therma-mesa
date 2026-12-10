import type { APIRoute } from "astro";
import { REPO, SITE } from "../../lib/data/build";

const DAY = 86_400_000;

export function securityTxt(built: Date): string {
  const expires = new Date((Math.floor(built.getTime() / DAY) + 364) * DAY).toISOString();
  return [
    "# RFC 9116",
    `Contact: ${REPO}/security/advisories/new`,
    "Contact: mailto:info@coloradostartups.org",
    `Expires: ${expires}`,
    "Preferred-Languages: en",
    `Canonical: ${SITE}/.well-known/security.txt`,
    `Policy: ${REPO}/security/policy`,
    "",
  ].join("\n");
}

export const GET: APIRoute = () =>
  new Response(securityTxt(new Date()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
