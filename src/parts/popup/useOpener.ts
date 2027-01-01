import { type MouseEvent, type PointerEvent, useRef, useState } from "react";

/** How long a press must last to be "hold, move, let go" and not a click. */
const HELD = 350;
export interface Opener {
  /** What the sheet belongs to; null while it is closed. */
  anchor: HTMLElement | null;
  /** Opened by keys: then the first row is chosen at once. */
  byKeys: boolean;
  open: (anchor: HTMLElement, byKeys?: boolean) => void;
  close: () => void;
  /** Was the button held until now? Then letting go on a row chooses it. */
  isHeld: () => boolean;
  press: {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    onMouseDown: (event: MouseEvent<HTMLElement>) => void;
    onClick: (event: MouseEvent<HTMLElement>) => void;
  };
}
/** Opens with the mouse when it goes down, with a finger when it goes up, and closes with the next click. */
export function useOpener(): Opener {
  const [state, setState] = useState<{ anchor: HTMLElement; byKeys: boolean } | null>(null);
  const since = useRef(0);
  const open = (anchor: HTMLElement, byKeys = false) => {
    anchor.focus({ preventScroll: true });
    setState({ anchor, byKeys });
  };
  const close = () => setState(null);
  return {
    anchor: state?.anchor ?? null,
    byKeys: state?.byKeys ?? false,
    open,
    close,
    isHeld: () => since.current > 0 && Date.now() - since.current > HELD,
    press: {
      onPointerDown: (event) => {
        since.current = 0;
        if (state || event.pointerType !== "mouse" || event.button !== 0 || event.ctrlKey) return;
        since.current = Date.now();
        open(event.currentTarget);
      },
      // The focus goes where the sheet wants it, not where the browser puts it after a press.
      onMouseDown: (event) => event.preventDefault(),
      onClick: (event) => {
        const isSamePress = since.current > 0 && event.detail > 0;
        since.current = 0;
        if (isSamePress) return;
        if (state) close();
        else open(event.currentTarget, event.detail === 0);
      },
    },
  };
}
