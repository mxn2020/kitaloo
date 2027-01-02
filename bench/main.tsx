/** One part alone, in any look, mode, language and size of letters. Only scripts/check-access.ts opens this page. */
import type { ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot, hydrateRoot } from "react-dom/client";
import { looks } from "kitaloo/looks";
import { loadFonts } from "../site/fonts";
import { drawn, type Shown } from "./drawn";

declare global {
  interface Window {
    show: (what: Shown) => Promise<void>;
    /** Takes over what the server wrote. Gives back what did not fit. */
    takeOver: (what: Shown, html: string) => Promise<string[]>;
  }
}
const found = import.meta.glob<{ default: ComponentType }>("../src/*/*/*.example.tsx");
const load = (part: string) => {
  const hit = Object.entries(found).find(([path]) => path.split("/").at(-2) === part);
  if (!hit) throw new Error(`No part ${part}`);
  return hit[1]();
};
const place = document.getElementById("root");
if (!place) throw new Error("No place");
const root = createRoot(place);
let n = 0;
window.show = async (what) => {
  const { part, look, mode, language = "en", letters = 1 } = what;
  const { default: Example } = await load(part);
  document.documentElement.style.fontSize = `${letters * 100}%`;
  document.documentElement.lang = language;
  document.documentElement.style.colorScheme = mode;
  loadFonts(looks[look]);
  n++;
  flushSync(() => root.render(<div key={n}>{drawn(what, Example)}</div>));
  await document.fonts.ready;
};
window.takeOver = async (what, html) => {
  const { default: Example } = await load(what.part);
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  box.innerHTML = html;
  const faults: string[] = [];
  const taken = hydrateRoot(box, drawn(what, Example), {
    onRecoverableError: (error) => faults.push(String(error).slice(0, 300)),
  });
  await new Promise((done) => setTimeout(done, 60));
  taken.unmount();
  return faults;
};
