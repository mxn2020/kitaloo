import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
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
  language: Language;
  isEditing: boolean;
}
const KEY = "kitaloo.site";
const isLook = (value: unknown): value is LookName => typeof value === "string" && value in looks;
const isLanguage = (value: unknown): value is Language =>
  ["en", "de", "nl"].includes(value as string);
const isMode = (value: unknown): value is Mode =>
  ["light", "dark", "system"].includes(value as string);

function read(): State {
  let saved: Record<string, unknown> = {};
  try {
    saved = (JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}) as Record<string, unknown>;
  } catch {
    // Closed storage or nonsense in it: the usual look.
  }
  const first = navigator.languages.map((one) => one.slice(0, 2)).find(isLanguage) ?? "en";
  const base = isLook(saved.base) ? saved.base : "sprue";
  return {
    path: location.pathname,
    base,
    theme: readTheme(saved.theme) ?? looks[base],
    mode: isMode(saved.mode) ? saved.mode : "system",
    language: isLanguage(saved.language) ? saved.language : first,
    isEditing: false,
  };
}
let state = read();
const listeners = new Set<() => void>();
function set(more: Partial<State>): void {
  state = { ...state, ...more };
  const { base, theme, mode, language } = state;
  try {
    const own = theme === looks[base] ? undefined : theme;
    localStorage.setItem(KEY, JSON.stringify({ base, mode, language, theme: own }));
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
export const setMode = (mode: Mode) => set({ mode });
export const setLanguage = (language: Language) => set({ language });
export const setEditing = (isEditing: boolean) => set({ isEditing });

export function go(to: string): void {
  const url = new URL(to, location.origin);
  if (url.origin !== location.origin) return location.assign(to);
  if (url.pathname !== location.pathname) {
    history.pushState(null, "", url.pathname + url.hash);
    set({ path: url.pathname });
    window.scrollTo(0, 0);
  }
  if (url.hash) document.querySelector(url.hash)?.scrollIntoView();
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
  window.addEventListener("popstate", () => set({ path: location.pathname }));
  window.addEventListener("hashchange", takeFromAddress);
}
