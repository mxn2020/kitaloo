import { version } from "../package.json";
import { callTool, TOOLS } from "./tools";
import type { Env } from "./types";

/**
 * The door for assistants: MCP over plain HTTP, without a session. Everything behind it only reads what the site shows
 * anyway, so there is no account, no key and nothing to keep.
 */
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;
const MOST = 64 * 1024;
const OPEN = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers":
    "content-type, accept, authorization, mcp-protocol-version, mcp-session-id, mcp-method, mcp-name",
  "access-control-max-age": "86400",
  "cache-control": "no-store",
};
type Id = string | number | null;
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const send = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...OPEN, "content-type": "application/json; charset=utf-8" },
  });
const fault = (id: Id, code: number, message: string, status = 200) =>
  send({ jsonrpc: "2.0", id, error: { code, message } }, status);

/** Reads at most so many bytes: a length in a header can be a lie. */
async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    const part = value as Uint8Array;
    size += part.byteLength;
    if (size > MOST) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(part, { stream: true });
  }
}
const INSTRUCTIONS =
  "Kitaloo is a React 19 library for the looks of apps. Search with search_parts, then read a unit with get_part before you write code with it. make_theme turns two colours into a readable theme for light and dark. Import each unit by itself, for instance kitaloo/button.";

export async function answerMcp(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: OPEN });
  if (request.method !== "POST")
    return new Response("This is an MCP server. Send JSON-RPC with POST.", {
      status: 405,
      headers: { ...OPEN, allow: "POST, OPTIONS", "content-type": "text/plain; charset=utf-8" },
    });
  const text = await readBody(request);
  if (text === null) return fault(null, -32600, "At most 64 KB", 413);
  let call: unknown;
  try {
    call = JSON.parse(text);
  } catch {
    return fault(null, -32700, "This is no JSON", 400);
  }
  if (!isObject(call) || call.jsonrpc !== "2.0" || typeof call.method !== "string")
    return fault(null, -32600, "One JSON-RPC 2.0 message at a time", 400);
  const { method } = call;
  // Messages without an id want no answer.
  if (call.id === undefined) return new Response(null, { status: 202, headers: OPEN });
  const id: Id = typeof call.id === "string" || typeof call.id === "number" ? call.id : null;
  const params = isObject(call.params) ? call.params : {};
  const good = (result: unknown) => send({ jsonrpc: "2.0", id, result });
  if (method === "initialize") {
    const wanted = VERSIONS.find((one) => one === params.protocolVersion);
    return good({
      protocolVersion: wanted ?? VERSIONS[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "kitaloo", title: "Kitaloo", version },
      instructions: INSTRUCTIONS,
    });
  }
  if (method === "ping") return good({});
  if (method === "tools/list") return good({ tools: TOOLS });
  if (method !== "tools/call") return fault(id, -32601, "This server only has tools");
  const name = typeof params.name === "string" ? params.name : "";
  if (!TOOLS.some((one) => one.name === name))
    return fault(id, -32602, `No such tool. There are: ${TOOLS.map((one) => one.name).join(", ")}`);
  const given = isObject(params.arguments) ? params.arguments : {};
  const { body, isBad } = await callTool(name, given, env);
  return good({
    content: [
      { type: "text", text: typeof body === "string" ? body : JSON.stringify(body, null, 2) },
    ],
    ...(isBad ? { isError: true } : {}),
  });
}
