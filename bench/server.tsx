import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { drawn, type Shown } from "./drawn";

const found = import.meta.glob<{ default: ComponentType }>("../src/*/*/*.example.tsx");
/** Draws one example as a server would: without a window, a document or a memory. */
export async function write(what: Shown): Promise<string> {
  const hit = Object.entries(found).find(([path]) => path.split("/").at(-2) === what.part);
  if (!hit) throw new Error(`No part ${what.part}`);
  const { default: Example } = await hit[1]();
  return renderToString(drawn(what, Example));
}
