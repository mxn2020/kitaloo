import { createContext, use, useRef, useSyncExternalStore } from "react";
import type { PartLooks } from "../theme/types";

export interface KitValue {
  looks: PartLooks;
  /** What the themes around add for themselves. */
  vars?: Readonly<Record<string, string>> | undefined;
  /** Words of the app or of a language; what is missing stays English. */
  words: Readonly<Record<string, string>>;
  language: string;
  /** Where windows, menus and hints are put, so that they carry the look of their place. */
  portal: HTMLElement | null;
}
export const KitContext = createContext<KitValue>({
  looks: {},
  words: {},
  language: "en",
  portal: null,
});
export const useKit = (): KitValue => use(KitContext);

/** The part's own `look`, else the theme's, else the usual one. */
export function useLook<K extends keyof PartLooks>(
  part: K,
  own: PartLooks[K],
  usual: NonNullable<PartLooks[K]>,
): NonNullable<PartLooks[K]> {
  return own ?? useKit().looks[part] ?? usual;
}

/** For Base UI portals: the place inside the nearest Kit, or the page when there is none. */
export const usePortal = (): HTMLElement | undefined => useKit().portal ?? undefined;

const MAC = () => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.userAgent);
const never = () => () => undefined;
/** Is this an Apple keyboard? On a server: no. */
export const useIsMac = (): boolean => useSyncExternalStore(never, MAC, () => false);

/** The newest function without making effects run again. */
export function useLatest<T>(value: T): { readonly current: T } {
  const kept = useRef(value);
  kept.current = value;
  return kept;
}
