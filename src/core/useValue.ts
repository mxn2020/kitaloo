import { useState } from "react";

/** A value that the app holds (`value`) or that the part holds itself (`start`). Every change is told either way. */
export function useValue<T>(
  value: T | undefined,
  start: T,
  onChange?: (value: T) => void,
): [T, (next: T) => void] {
  const [own, setOwn] = useState(start);
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [value === undefined ? own : value, set];
}
