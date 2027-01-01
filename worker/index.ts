/** Serves the built website. Everything is a file; the worker only adds what files cannot say about themselves. */
interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}
const SAFE: Readonly<Record<string, string>> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "content-security-policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
/** Made for programs: other sites and tools may read them. */
const isOpen = (path: string) =>
  /^\/(parts\/[\w-]+\.json|parts\.json|llms(-full)?\.txt)$/.test(path);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD")
      return new Response("Only for reading", { status: 405, headers: { allow: "GET, HEAD" } });
    const found = await env.ASSETS.fetch(request);
    const headers = new Headers(found.headers);
    for (const [name, value] of Object.entries(SAFE)) headers.set(name, value);
    const isPage = headers.get("content-type")?.includes("text/html") ?? false;
    // Without this an unknown file would answer with the website, and a program would read that as JSON.
    if (isPage && /\.\w+$/.test(pathname) && !pathname.endsWith(".html")) {
      const isJson = pathname.endsWith(".json");
      headers.set(
        "content-type",
        isJson ? "application/json; charset=utf-8" : "text/plain; charset=utf-8",
      );
      headers.set("cache-control", "no-store");
      headers.set("access-control-allow-origin", "*");
      headers.delete("content-length");
      headers.delete("etag");
      const text = isJson ? '{"error":"No such part. The list is /parts.json"}' : "No such file";
      return new Response(request.method === "HEAD" ? null : text, { status: 404, headers });
    }
    if (isOpen(pathname)) headers.set("access-control-allow-origin", "*");
    if (/^\/assets\/.+-[\w-]{8}\.\w+$/.test(pathname))
      headers.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(found.body, { status: found.status, headers });
  },
};
