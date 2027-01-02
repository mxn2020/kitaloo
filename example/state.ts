import { useMemo, useSyncExternalStore } from "react";

interface State {
  /** Who is signed in. */
  mail: string | null;
  name: string;
  /** What is borrowed here. */
  mine: readonly string[];
}
const NOBODY: State = { mail: null, name: "", mine: [] };
let state = NOBODY;
const watchers = new Set<() => void>();
const tellAll = () => {
  for (const tell of watchers) tell();
};
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => {
    watchers.delete(tell);
  };
};
export function change(more: Partial<State>): void {
  state = { ...state, ...more };
  tellAll();
}
/** Before another person comes in, everything of the last one goes. */
export const startAfresh = () => change(NOBODY);
export const useShed = (): State => useSyncExternalStore(watch, () => state);

/** The address lives behind the #, so that the example runs on any server. "#/tools?kind=wood" */
const watchAddress = (tell: () => void) => {
  const stop = watch(tell);
  window.addEventListener("hashchange", tell);
  return () => {
    stop();
    window.removeEventListener("hashchange", tell);
  };
};
export function useHere(): { path: string; search: string } {
  const hash = useSyncExternalStore(watchAddress, () => location.hash);
  return useMemo(() => {
    const [path = "", search = ""] = hash.replace(/^#/, "").split("?");
    return { path: path.startsWith("/") ? path : "/", search: search && `?${search}` };
  }, [hash]);
}
export function go(href: string): void {
  // Links that do not begin with # lead out of this app.
  if (!href.startsWith("#")) return location.assign(href);
  location.hash = href.slice(1);
  window.scrollTo(0, 0);
}
/** The same page with other filters: one step back leaves the page, not the last filter. */
export function put(href: string): void {
  history.replaceState(null, "", href);
  tellAll();
}
