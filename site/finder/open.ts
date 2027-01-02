import { useSyncExternalStore } from "react";

interface Finder {
  isOpen: boolean;
  /** What is searched for when it opens. */
  words: string;
}
let state: Finder = { isOpen: false, words: "" };
const watchers = new Set<() => void>();
function set(next: Finder): void {
  state = next;
  for (const tell of watchers) tell();
}
export const setFinding = (isOpen: boolean) => set({ isOpen, words: "" });
/** Ctrl K and ⌘K, also before the search itself is loaded. */
export function listenForFinder(): void {
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.shiftKey) return;
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    setFinding(!state.isOpen);
  });
}
export const useFinder = () => ({
  ...useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => {
        watchers.delete(tell);
      };
    },
    () => state,
  ),
  find: (words: string) => set({ isOpen: true, words }),
});
