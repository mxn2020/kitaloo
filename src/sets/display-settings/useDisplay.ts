import { useEffect, useSyncExternalStore } from "react";
import { keep, recall } from "../../core/save";
import type { Mode } from "../../theme/types";

export interface Display {
  mode: Mode;
  /** 1 is normal, 1.5 half as large again. */
  letters: number;
  /** Less movement than the device asks for. */
  isStill: boolean;
}
export const USUAL: Display = { mode: "system", letters: 1, isStill: false };
export const LETTERS = { least: 0.9, most: 2 } as const;
export const isDisplay = (value: unknown): value is Display => {
  if (typeof value !== "object" || value === null) return false;
  const { mode, letters, isStill } = value as Record<string, unknown>;
  return (
    (mode === "light" || mode === "dark" || mode === "system") &&
    typeof letters === "number" &&
    letters >= LETTERS.least &&
    letters <= LETTERS.most &&
    typeof isStill === "boolean"
  );
};
interface Store {
  value: Display;
  watchers: Set<() => void>;
}
const stores = new Map<string, Store>();
function storeOf(key: string): Store {
  let store = stores.get(key);
  if (!store) {
    store = { value: recall(key, isDisplay) ?? USUAL, watchers: new Set() };
    stores.set(key, store);
  }
  return store;
}
/** Puts letters and movement on the page; for an app that keeps the choice itself, for instance in the account. */
export function applyDisplay({ letters, isStill }: Display): void {
  const root = document.documentElement;
  root.style.fontSize = letters === 1 ? "" : `${Math.round(letters * 100)}%`;
  root.toggleAttribute("data-still", isStill);
}
/**
 * A few lines of script for the `<head>`: they put light or dark, letters and movement on the page before it is drawn,
 * so that a dark page does not begin with a white flash. Write them into the page on your server, or into a file of
 * their own when your rules forbid scripts inside the page.
 *
 * @example
 * const html = `<head><script>${displayScript()}</script>`;
 */
export function displayScript(rememberAs = "kitaloo.display"): string {
  const key = JSON.stringify(rememberAs).replaceAll("<", "\\u003c");
  return `try{let d=JSON.parse(localStorage.getItem(${key})),r=document.documentElement,n=d&&d.letters;if(d){if(/^(light|dark)$/.test(d.mode))r.style.colorScheme=d.mode;if(n>=${LETTERS.least}&&n<=${LETTERS.most}&&n!==1)r.style.fontSize=Math.round(n*100)+"%";if(d.isStill===true)r.setAttribute("data-still","")}}catch{}`;
}
/**
 * Keeps what somebody chose on this device and applies it to the page: the letters through the font size of the root
 * (every size of the kit follows it), less movement as `data-still` there. Give `mode` to your `Kit`.
 *
 * @example
 * const [display, setDisplay] = useDisplay();
 * <Kit mode={display.mode}><DisplaySettings value={display} onChange={setDisplay} /></Kit>
 */
export function useDisplay(rememberAs = "kitaloo.display"): [Display, (next: Display) => void] {
  const value = useSyncExternalStore(
    (tell) => {
      const { watchers } = storeOf(rememberAs);
      watchers.add(tell);
      return () => {
        watchers.delete(tell);
      };
    },
    () => storeOf(rememberAs).value,
    () => USUAL,
  );
  useEffect(() => {
    applyDisplay(value);
    // What `displayScript` put there before the first picture follows the choice from now on.
    document.documentElement.style.colorScheme = value.mode === "system" ? "" : value.mode;
  }, [value]);
  const set = (next: Display) => {
    const store = storeOf(rememberAs);
    store.value = isDisplay(next) ? next : USUAL;
    keep(rememberAs, store.value);
    for (const tell of store.watchers) tell();
  };
  return [value, set];
}
