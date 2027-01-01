import { type ComponentPropsWithRef, type RefObject, useLayoutEffect, useRef } from "react";
import { Bit, type Piece } from "../../core/Bit";
import { useLatest } from "../../core/context";
import { type Anchor, lay, type Laying } from "./lay";
import { POPUP } from "./popup";

interface PopProps extends Omit<ComponentPropsWithRef<"div">, "ref">, Partial<Laying> {
  k: string;
  anchor: Anchor;
  /** Somebody pressed elsewhere, or the anchor scrolled out of sight. */
  onLeave: () => void;
  box?: RefObject<HTMLDivElement | null>;
  piece?: Piece | undefined;
}
/**
 * A sheet in the browser's own top layer. It stays where it is in the page's tree: so it has the look of its place, and
 * it also works inside a <dialog>, where a sheet at the end of the page could not be reached.
 */
export function Pop(props: PopProps) {
  const { k, anchor, onLeave, side = "bottom", align = "start", gap = 6, box, ...rest } = props;
  const own = useRef<HTMLDivElement>(null);
  const ref = box ?? own;
  const leave = useLatest(onLeave);
  useLayoutEffect(() => {
    const sheet = ref.current;
    if (!sheet) return;
    sheet.showPopover();
    const put = () => {
      if (!lay(sheet, anchor, { side, align, gap })) leave.current();
    };
    put();
    const scroll = (event: Event) => {
      if (!(event.target instanceof Node && sheet.contains(event.target))) put();
    };
    const press = (event: PointerEvent) => {
      const on = event.target as Element;
      // A window or a message that lies over the sheet is not "elsewhere".
      const over = on.closest("[data-window], [data-k=toaster]");
      if (over && !over.contains(sheet)) return;
      if (!sheet.contains(on) && !(anchor instanceof Element && anchor.contains(on)))
        leave.current();
    };
    const size = new ResizeObserver(put);
    size.observe(sheet);
    if (anchor instanceof Element) size.observe(anchor);
    const view = window.visualViewport;
    document.addEventListener("pointerdown", press, true);
    window.addEventListener("scroll", scroll, { capture: true, passive: true });
    window.addEventListener("resize", put);
    view?.addEventListener("resize", put);
    view?.addEventListener("scroll", put);
    return () => {
      size.disconnect();
      document.removeEventListener("pointerdown", press, true);
      window.removeEventListener("scroll", scroll, { capture: true });
      window.removeEventListener("resize", put);
      view?.removeEventListener("resize", put);
      view?.removeEventListener("scroll", put);
    };
  }, [ref, anchor, side, align, gap, leave]);
  return <Bit {...rest} k={k} ref={ref} popover="manual" {...POPUP} />;
}
