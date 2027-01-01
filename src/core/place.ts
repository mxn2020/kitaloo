import { useEffect, useId, useSyncExternalStore } from "react";

/** Something that may stand in a page once. When several stand there, the first one works and the others wait. */
export interface Place {
  watch: (tell: () => void) => () => void;
  standing: readonly string[];
  set: (next: readonly string[]) => void;
}
export function makePlace(): Place {
  const watchers = new Set<() => void>();
  const place: Place = {
    standing: [],
    watch: (tell) => {
      watchers.add(tell);
      return () => {
        watchers.delete(tell);
      };
    },
    set: (next) => {
      place.standing = next;
      for (const tell of watchers) tell();
    },
  };
  return place;
}
/** Takes a place and says whether it is the first. */
export function useFirst(place: Place): boolean {
  const id = useId();
  const first = useSyncExternalStore(
    place.watch,
    () => place.standing[0],
    () => undefined,
  );
  useEffect(() => {
    place.set([...place.standing, id]);
    return () => place.set(place.standing.filter((one) => one !== id));
  }, [place, id]);
  return first === id;
}
