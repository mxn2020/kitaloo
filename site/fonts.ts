import type { Theme } from "kitaloo/theme";

/** The fonts of the looks, each fetched only when a look uses it. They lie on this site; nobody else is asked. */
const FONTS: Readonly<Record<string, () => Promise<unknown>>> = {
  "Schibsted Grotesk Variable": () => import("@fontsource-variable/schibsted-grotesk"),
  "Archivo Variable": () => import("@fontsource-variable/archivo/wdth.css"),
  "Figtree Variable": () => import("@fontsource-variable/figtree"),
  "Gabarito Variable": () => import("@fontsource-variable/gabarito"),
  "Literata Variable": () =>
    Promise.all([
      import("@fontsource-variable/literata/opsz.css"),
      import("@fontsource-variable/literata/opsz-italic.css"),
    ]),
  "Instrument Sans Variable": () => import("@fontsource-variable/instrument-sans"),
  "Newsreader Variable": () => import("@fontsource-variable/newsreader/opsz.css"),
  "Martian Mono Variable": () => import("@fontsource-variable/martian-mono/wdth.css"),
  "Zilla Slab": () =>
    Promise.all([
      import("@fontsource/zilla-slab/400.css"),
      import("@fontsource/zilla-slab/600.css"),
      import("@fontsource/zilla-slab/700.css"),
    ]),
};
const asked = new Set<string>();
export function loadFonts({ type }: Theme): void {
  for (const [name, load] of Object.entries(FONTS)) {
    if (asked.has(name) || ![type?.body, type?.head].some((stack) => stack?.includes(name)))
      continue;
    asked.add(name);
    // Without the font the next one of the stack is used; that is no reason for a broken page.
    load().catch(() => asked.delete(name));
  }
}
export interface Letters {
  name: string;
  body: string;
  head?: string;
}
/** Pairs to choose from in the theme editor. */
export const LETTERS: readonly Letters[] = [
  { name: "Schibsted Grotesk", body: '"Schibsted Grotesk Variable", system-ui, sans-serif' },
  { name: "Archivo", body: '"Archivo Variable", Arial, sans-serif' },
  {
    name: "Gabarito + Figtree",
    body: '"Figtree Variable", system-ui, sans-serif',
    head: '"Gabarito Variable", system-ui, sans-serif',
  },
  { name: "Literata", body: '"Literata Variable", Georgia, serif' },
  {
    name: "Newsreader + Instrument Sans",
    body: '"Instrument Sans Variable", system-ui, sans-serif',
    head: '"Newsreader Variable", Georgia, serif',
  },
  { name: "Zilla Slab", body: '"Zilla Slab", Rockwell, Georgia, serif' },
  { name: "Martian Mono", body: '"Martian Mono Variable", ui-monospace, monospace' },
  { name: "The device's own", body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
];
