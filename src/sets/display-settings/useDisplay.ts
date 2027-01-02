import { useEffect, useSyncExternalStore } from "react";
import { keep, recall } from "../../core/save";
import { LETTERS } from "../../theme/display";
import type { Mode } from "../../theme/types";

export { LETTERS };
export { displayScript } from "../../theme/display";

export interface Display {
  mode: Mode;
  /** 1 is normal, 1.5 half as large again. */
  letters: number;
  /** Less movement than the device asks for. */
  isStill: boolean;
}
export const USUAL: Display = { mode: "system", letters: 1, isStill: false };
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
