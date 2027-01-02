import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
// From its own file: the settings themselves bring a slider along, and the first page need not wait for it.
import {
  applyDisplay,
  type Display,
  isDisplay,
  USUAL,
} from "../src/sets/display-settings/useDisplay";
import { type LookName, looks } from "kitaloo/looks";
import { type Mode, readTheme, type Theme } from "kitaloo/theme";
import { loadFonts } from "./fonts";

export type Language = "en" | "de" | "nl";
interface State {
  path: string;
  theme: Theme;
  /** The look it began with; the editor goes back to it. */
  base: LookName;
  mode: Mode;
  /** Larger letters, 1 is normal. */
  letters: number;
  isStill: boolean;
  language: Language;
  isEditing: boolean;
}
const KEY = "kitaloo.site";
const isLook = (value: unknown): value is LookName => typeof value === "string" && value in looks;
const isLanguage = (value: unknown): value is Language =>
  ["en", "de", "nl"].includes(value as string);
const isMode = (value: unknown): value is Mode =>
  ["light", "dark", "system"].includes(value as string);

/** "/parts/" is the same page as "/parts". */
const pathNow = () => location.pathname.replace(/(.)\/+$/, "$1");

function read(): State {
  let saved: Record<string, unknown> = {};
  try {
    saved = (JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}) as Record<string, unknown>;
  } catch {
    // Closed storage or nonsense in it: the usual look.
  }
  const first = navigator.languages.map((one) => one.slice(0, 2)).find(isLanguage) ?? "en";
  const base = isLook(saved.base) ? saved.base : "sprue";
  const mode = isMode(saved.mode) ? saved.mode : USUAL.mode;
  const display = { mode, letters: saved.letters, isStill: saved.isStill };
  return {
    ...(isDisplay(display) ? display : { ...USUAL, mode }),
    path: pathNow(),
    base,
    theme: readTheme(saved.theme) ?? looks[base],
    language: isLanguage(saved.language) ? saved.language : first,
    isEditing: false,
  };
}
let state = read();
const listeners = new Set<() => void>();
function set(more: Partial<State>): void {
  state = { ...state, ...more };
  const { base, theme, mode, letters, isStill, language } = state;
  try {
    const own = theme === looks[base] ? undefined : theme;
    localStorage.setItem(
      KEY,
      JSON.stringify({ base, mode, letters, isStill, language, theme: own }),
    );
  } catch {
    // It works for this visit only.
  }
  for (const tell of listeners) tell();
}
export const useSite = (): State =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => state,
  );

export function setTheme(theme: Theme): void {
  loadFonts(theme);
  set({ theme });
}
/** Changes with a soft cross-fade of the whole page, where the browser can do it and people want movement. */
function softly(change: () => void): void {
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isStill || !document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change)).finished.catch(() => undefined);
}
export function setLook(base: LookName): void {
  loadFonts(looks[base]);
  softly(() => set({ base, theme: looks[base] }));
}
export function setDisplay(display: Display): void {
  set(display);
  applyDisplay(display);
}
export const setLanguage = (language: Language) => set({ language });
export const languageNow = () => state.language;
export const setEditing = (isEditing: boolean) => set({ isEditing });

/** Brings a place on the page into sight; a page that is still being fetched gets some time. */
function show(id: string, tries = 20): void {
  const place = id ? document.getElementById(id) : null;
  if (place) return place.scrollIntoView();
  if (id && tries > 0) setTimeout(() => show(id, tries - 1), 50);
}
export function go(to: string): void {
  const url = new URL(to, location.origin);
  if (url.origin !== location.origin) return location.assign(to);
  const id = decodeURIComponent(url.hash.slice(1));
  // On the same page the browser does it, and everybody who listens for the address hears of it.
  if (url.pathname === location.pathname) {
    if (url.hash) location.hash = url.hash;
    else window.scrollTo(0, 0);
    return;
  }
  history.pushState(null, "", url.pathname + url.hash);
  set({ path: pathNow() });
  window.scrollTo(0, 0);
  show(id);
}

const encode = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const decode = (text: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (one) =>
      one.charCodeAt(0),
    ),
  );
/** An address that opens this site in this look. The look stands behind the #, so no server ever sees it. */
export const addressOf = (theme: Theme): string =>
  `${location.origin}/#look=${encode(JSON.stringify(theme))}`;
function takeFromAddress(): void {
  const text = /^#look=([\w-]+)$/.exec(location.hash)?.[1];
  if (!text) return;
  try {
    const theme = readTheme(JSON.parse(decode(text)));
    if (theme) setTheme(theme);
  } catch {
    // A cut off address: the visitor's own look stays.
  }
  history.replaceState(null, "", location.pathname);
}
/** Once, before the first picture. */
export function startSite(): void {
  takeFromAddress();
  loadFonts(state.theme);
  applyDisplay(state);
  window.addEventListener("popstate", () => set({ path: pathNow() }));
  window.addEventListener("hashchange", takeFromAddress);
}
