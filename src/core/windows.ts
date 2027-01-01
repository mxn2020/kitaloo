import { useSyncExternalStore } from "react";

/**
 * The open windows that shut off the page behind them, the topmost last. Messages and hints must lie in the topmost one:
 * nobody can see or press what lies under it.
 */
let open: readonly HTMLElement[] = [];
const watchers = new Set<() => void>();
function set(next: readonly HTMLElement[]): void {
  open = next;
  for (const tell of watchers) tell();
}
/** Gives back how to take it away. */
export function addWindow(inside: HTMLElement): () => void {
  set([...open, inside]);
  return () => set(open.filter((one) => one !== inside));
}
export const useTopWindow = (): HTMLElement | undefined =>
  useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => {
        watchers.delete(tell);
      };
    },
    () => open.at(-1),
    () => undefined,
  );

/** What had the focus before a window opened. A window opened by another one leads back to the opener of that one. */
const openers = new WeakMap<Element, Element>();
export function noteOpener(box: Element, opener: Element | null): void {
  const at = document.activeElement;
  const from = at && at !== document.body ? at : opener;
  if (from) openers.set(box, from);
}
export function focusOpener(box: Element): void {
  let to = openers.get(box);
  while (to && !to.isConnected) {
    const around = to.closest("[data-window]");
    to = around ? openers.get(around) : undefined;
  }
  if (to instanceof HTMLElement) to.focus({ preventScroll: true });
}
