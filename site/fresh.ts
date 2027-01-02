/**
 * After a release the files of the version before are gone. A window that was open then loads the page again by itself:
 * at once, then after 2, 5 and 10 seconds, since a file of the new version can be missing for a moment too. After that
 * it stops, and a button is offered. It never goes round in circles.
 */
const KEY = "kitaloo.fresh";
const WAITS = [0, 2_000, 5_000, 10_000];
/** Afterwards it is another release. */
const OVER = 120_000;

function read(): { n: number; at: number } {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "") as { n?: unknown; at?: unknown };
    if (typeof kept.n === "number" && typeof kept.at === "number" && Date.now() - kept.at < OVER)
      return { n: kept.n, at: kept.at };
  } catch {
    // Nothing kept, or nothing readable.
  }
  return { n: 0, at: 0 };
}
/** A page that loads anew would lose what somebody is writing. */
const hasTyped = () =>
  [...document.querySelectorAll<HTMLTextAreaElement>("dialog[open] textarea")].some(
    (one) => one.value !== "",
  );
let isOld = false;
const watchers = new Set<() => void>();
export const fresh = {
  watch: (tell: () => void) => {
    watchers.add(tell);
    return () => {
      watchers.delete(tell);
    };
  },
  isOld: () => isOld,
  load: () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      // Closed storage: there was nothing in it either.
    }
    location.reload();
  },
};
export function loadFreshAfterRelease(): void {
  let isWaiting = false;
  const ask = () => {
    isOld = true;
    for (const tell of watchers) tell();
  };
  window.addEventListener("vite:preloadError", (event) => {
    if (!navigator.onLine) return;
    if (isWaiting) return event.preventDefault();
    const { n } = read();
    const wait = WAITS[n];
    if (wait === undefined || hasTyped()) return ask();
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ n: n + 1, at: Date.now() }));
    } catch {
      // Without a memory it could go round for ever.
      return ask();
    }
    isWaiting = true;
    event.preventDefault();
    setTimeout(() => location.reload(), wait);
  });
}
