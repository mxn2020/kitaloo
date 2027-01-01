import { useEffect, useRef, useState } from "react";

/** The person closed a window on purpose: nothing went wrong, so nothing is said. */
export class Left extends Error {
  override name = "Left";
}
/** One thing at a time, with what went wrong. */
export function useWork(otherwise: string) {
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const busy = useRef(false);
  const run = async (work: () => Promise<unknown>): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    setIsBusy(true);
    setFault(undefined);
    try {
      await work();
      return true;
    } catch (error) {
      if (!(error instanceof Left))
        setFault(error instanceof Error && error.message ? error.message : otherwise);
      return false;
    } finally {
      busy.current = false;
      setIsBusy(false);
    }
  };
  return { isBusy, fault, setFault, run };
}
/** Counts down the seconds until a new code may be asked for. */
export function useWait(): [number, (seconds: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return [left, setLeft];
}
