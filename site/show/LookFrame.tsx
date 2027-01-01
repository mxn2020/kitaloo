import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Kit } from "kitaloo/kit";
import type { Mode, Theme } from "kitaloo/theme";
import { loadFonts } from "../fonts";

interface LookFrameProps {
  theme: Theme;
  mode?: Mode;
  /** The screen it pretends to be, in pixels; in a narrow place it pretends to be a phone. */
  width?: number;
  height?: number;
  /** Only to look at: no focus, no clicks. */
  isPicture?: boolean;
  children: ReactNode;
}
const PHONE = { width: 390, height: 720 };
/** A screen inside the page, drawn smaller. The kit asks how much room it has, not how wide the window is. */
export function LookFrame({
  theme,
  mode,
  width = 1340,
  height = 860,
  isPicture,
  children,
}: LookFrameProps) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useLayoutEffect(() => {
    loadFonts(theme);
  }, [theme]);
  useLayoutEffect(() => {
    const one = box.current;
    if (!one) return;
    const watch = new ResizeObserver(() => setRoom(one.clientWidth));
    watch.observe(one);
    setRoom(one.clientWidth);
    return () => watch.disconnect();
  }, []);
  // A single part needs no phone around it.
  const screen = room < 480 && width > 600 ? PHONE : { width, height };
  const scale = room / screen.width;
  return (
    <div ref={box} className="look-frame" style={{ height: screen.height * scale }}>
      <div
        className="look-screen"
        inert={isPicture}
        style={{ width: screen.width, height: screen.height, transform: `scale(${scale})` }}
      >
        <Kit
          theme={theme}
          {...(mode ? { mode } : {})}
          className="look-kit"
          style={{ "--k-app-frame-height": `${screen.height}px` } as Record<string, string>}
        >
          {children}
        </Kit>
      </div>
    </div>
  );
}
