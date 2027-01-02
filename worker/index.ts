/** Serves the built website. Everything is a file; the worker adds what files cannot say about themselves, and the door for assistants. */
import { SITE } from "../site/routes";
import { routeAt, withHead } from "./heads";
import { answerMcp } from "./mcp";
import type { Env } from "./types";

const SAFE: Readonly<Record<string, string>> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
/** Made for programs: other sites and tools may read them. */
const isOpen = (path: string) =>
  /^\/(parts\/[\w-]+\.json|parts\.json|llms(-full)?\.txt)$/.test(path);
const withSafe = (answer: Response): Response => {
  for (const [name, value] of Object.entries(SAFE)) answer.headers.set(name, value);
  return answer;
};
const text = (body: string, more: ResponseInit = {}) =>
  new Response(body, {
    ...more,
    headers: { "content-type": "text/plain; charset=utf-8", ...more.headers },
  });
/** Half a year ahead, counted from today: a fixed day would one morning be over without anybody seeing it. */
function security(): string {
  const until = new Date(Date.now() + 180 * 86_400_000);
  until.setUTCHours(0, 0, 0, 0);
  return [
    "Contact: https://github.com/mxn2020/kitaloo/issues/new",
    `Expires: ${until.toISOString()}`,
    "Preferred-Languages: en, de, nl",
    `Canonical: ${SITE}/.well-known/security.txt`,
    "Policy: https://github.com/mxn2020/kitaloo/blob/main/SECURITY.md",
    "",
  ].join("\n");
}
async function answer(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  if (pathname === "/mcp") {
    // A person who opens the address of the door gets the page about it.
    const isPerson =
      request.method === "GET" && (request.headers.get("accept") ?? "").includes("text/html");
    return isPerson
      ? new Response(null, { status: 303, headers: { location: "/assistant" } })
      : answerMcp(request, env);
  }
  if (request.method !== "GET" && request.method !== "HEAD")
    return text("Only for reading", { status: 405, headers: { allow: "GET, HEAD" } });
  const isHead = request.method === "HEAD";
  if (pathname === "/.well-known/security.txt") return text(isHead ? "" : security());

  const isFile = /\.\w+$/.test(pathname) && !pathname.endsWith(".html");
  if (isFile) {
    const found = await env.ASSETS.fetch(request);
    const headers = new Headers(found.headers);
    // A file that is not there comes back as the website, and a program would read that as JSON.
    if (headers.get("content-type")?.includes("text/html")) {
      const isJson = pathname.endsWith(".json");
      const body = isJson ? '{"error":"No such part. The list is /parts.json"}' : "No such file";
      return text(isHead ? "" : body, {
        status: 404,
        headers: {
          "content-type": `${isJson ? "application/json" : "text/plain"}; charset=utf-8`,
          "cache-control": "no-store",
          "access-control-allow-origin": "*",
        },
      });
    }
    if (isOpen(pathname)) headers.set("access-control-allow-origin", "*");
    if (/^\/assets\/.+-[\w-]{8}\.\w+$/.test(pathname))
      headers.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(found.body, { status: found.status, headers });
  }
  // One address for each page: "/parts/" and "/index.html" lead to the one without.
  const path = `/${pathname
    .replace(/(^|\/)index\.html$/, "/")
    .split("/")
    .filter(Boolean)
    .join("/")}`;
  const route = routeAt(path);
  if (path !== pathname && route)
    return new Response(null, { status: 301, headers: { location: `${path}${url.search}` } });
  const page = await env.ASSETS.fetch(new Request(new URL("/", url)));
  const html = withHead(await page.text(), route);
  return new Response(isHead ? null : html, {
    status: route ? 200 : 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
export default {
  fetch: async (request: Request, env: Env): Promise<Response> =>
    withSafe(await answer(request, env)),
};
