/** One part alone, in any look, mode, language and size of letters. Only scripts/check-access.ts opens this page. */
import { type ComponentType, StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Kit } from "kitaloo/kit";
import { type LookName, looks } from "kitaloo/looks";
import { de } from "kitaloo/words/de";
import { loadFonts } from "../site/fonts";

export interface Shown {
  part: string;
  look: LookName;
  mode: "light" | "dark";
  language?: "en" | "de";
  /** 2: letters of twice the size. */
  letters?: number;
}
declare global {
  interface Window {
    show: (what: Shown) => Promise<void>;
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
window.show = async ({ part, look, mode, language = "en", letters = 1 }) => {
  const { default: Example } = await load(part);
  document.documentElement.style.fontSize = `${letters * 100}%`;
  document.documentElement.lang = language;
  document.documentElement.style.colorScheme = mode;
  loadFonts(looks[look]);
  flushSync(() =>
    root.render(
      <StrictMode>
        <Kit
          key={++n}
          theme={looks[look]}
          mode={mode}
          language={language}
          words={language === "de" ? de : {}}
          style={{ minHeight: "100dvh" }}
        >
          <main style={{ padding: "1rem" }}>
            <Example />
          </main>
        </Kit>
      </StrictMode>,
    ),
  );
  await document.fonts.ready;
};
