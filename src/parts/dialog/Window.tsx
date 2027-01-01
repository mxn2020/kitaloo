import {
  type ComponentPropsWithRef,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Bit, type Piece } from "../../core/Bit";
import { KitContext, useKit, useLatest } from "../../core/context";
import { addWindow, focusOpener, noteOpener } from "../../core/windows";

/** As long as a window may take to go away. */
const GOING = 450;
export interface WindowProps extends Omit<ComponentPropsWithRef<"dialog">, "ref" | "onClose"> {
  k: string;
  piece?: Piece | undefined;
  isOpen: boolean;
  /** Escape, a press beside it, or the way back of a phone. */
  onLeave: () => void;
  /** A press beside it does nothing. */
  isSticky?: boolean | undefined;
  /** The page behind stays usable. */
  isBeside?: boolean | undefined;
  /** What gets the focus first; otherwise the browser chooses. */
  first?: (box: HTMLElement) => HTMLElement | null | undefined;
  /** Where the focus returns to when nothing had it, as in Safari after a click. */
  opener?: () => Element | null;
  box?: { current: HTMLDialogElement | null };
  children: ReactNode;
}
/**
 * The browser's own <dialog>, which all windows of the kit are made of. It lies above everything, shuts off the page
 * behind it, and gives the focus back. It stays in the page a moment longer, so that it can go away softly.
 */
export function Window({ isOpen, ...props }: WindowProps) {
  const [isHere, setIsHere] = useState(isOpen);
  const portal = useKit().portal;
  if (isOpen && !isHere) setIsHere(true);
  useEffect(() => {
    if (isOpen) return;
    const timer = setTimeout(() => setIsHere(false), GOING);
    return () => clearTimeout(timer);
  }, [isOpen]);
  if (!isHere || typeof document === "undefined") return null;
  return createPortal(<Box isOpen={isOpen} {...props} />, portal ?? document.body);
}
function Box(props: WindowProps) {
  const { k, piece, isOpen, onLeave, isSticky, isBeside, first, opener, box, children, ...rest } =
    props;
  const ref = useRef<HTMLDialogElement>(null);
  const [inside, setInside] = useState<HTMLElement | null>(null);
  const latest = useLatest({ first, opener, onLeave });
  const pressed = useRef(false);
  /** While it goes away it still shows what was in it. */
  const last = useRef(children);
  if (isOpen) last.current = children;
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen) return;
    if (box) box.current = dialog;
    noteOpener(dialog, latest.current.opener?.() ?? null);
    if (isBeside) dialog.show();
    else dialog.showModal();
    latest.current.first?.(dialog)?.focus();
    return () => {
      dialog.close();
      focusOpener(dialog);
    };
  }, [isOpen, isBeside, box, latest]);
  useEffect(() => {
    if (!isOpen || !inside || isBeside) return;
    const takeAway = addWindow(inside);
    return () => takeAway();
  }, [isOpen, inside, isBeside]);
  const kit = useKit();
  const value = useMemo(() => ({ ...kit, portal: inside }), [kit, inside]);
  const isOutside = (event: { target: EventTarget; clientX: number; clientY: number }) => {
    if (event.target !== ref.current) return false;
    const { left, right, top, bottom } = ref.current.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    return x < left || x > right || y < top || y > bottom;
  };
  return (
    <Bit
      tabIndex={-1}
      {...rest}
      as="dialog"
      k={k}
      piece={piece}
      ref={ref}
      data-window={isBeside ? "beside" : ""}
      // A file field inside tells of its own "cancel"; that is not ours.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onLeave();
      }}
      // Browsers may close it without asking, for instance at the second Escape in a row.
      onClose={(event) => {
        if (event.target !== event.currentTarget || !isOpen || event.currentTarget.open) return;
        latest.current.onLeave();
        // The app kept it open: then it is open.
        setTimeout(() => {
          const dialog = ref.current;
          if (dialog?.isConnected && !dialog.open && dialog.dataset.wanted) dialog.showModal();
        });
      }}
      data-wanted={isOpen ? "1" : undefined}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        if (event.key !== "Escape") return;
        // No window below may take the same Escape for itself.
        event.stopPropagation();
        if (isBeside) onLeave();
      }}
      onPointerDown={(event: PointerEvent<HTMLDialogElement>) => {
        rest.onPointerDown?.(event);
        pressed.current = isOutside(event);
      }}
      onClick={(event) => {
        if (pressed.current && isOutside(event) && !isSticky) onLeave();
        pressed.current = false;
      }}
    >
      <KitContext value={value}>{last.current}</KitContext>
      <div data-k="window-portal" ref={setInside} />
    </Bit>
  );
}
export type Trigger = ReactElement<Record<string, unknown>>;
/** To the first field, if there is one; after a tap not, or the keys of a phone would cover the window at once. */
export const firstField = (box: HTMLElement): HTMLElement | null =>
  matchMedia("(pointer: coarse)").matches
    ? null
    : box.querySelector<HTMLElement>(
        "input:not([hidden], [type=hidden], :disabled), textarea, [role=combobox]",
      );
