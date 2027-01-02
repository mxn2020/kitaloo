import { type ReactElement, type ReactNode, useId, useSyncExternalStore } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { useTrigger } from "../dialog/useTrigger";
import { firstField, Window } from "../dialog/Window";
import { IconButton } from "../icon-button/IconButton";
import { IconClose } from "../icon/icons";
import { useSwipe } from "./useSwipe";

export interface SheetProps {
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title: ReactNode;
  /** start and end are the sides in reading direction; auto: from the end, and from below on a phone. Default end. */
  side?: "start" | "end" | "bottom" | "auto";
  children: ReactNode;
  actions?: ReactNode;
  /** The page behind stays usable: for a list of filters or an inspector. */
  isBeside?: boolean;
  pieces?: Pieces<"popup" | "title" | "body" | "actions">;
}
const phone = {
  ask: () => window.matchMedia("(max-width: 40rem)"),
  on(tell: () => void) {
    const asked = phone.ask();
    asked.addEventListener("change", tell);
    return () => asked.removeEventListener("change", tell);
  },
  now: () => phone.ask().matches,
};
/**
 * Whoever starts to type at once must not press "Close" with the first space. A field far below what there is to read
 * does not count: the sheet would begin in its middle.
 */
const fieldOfBody = (box: HTMLElement) => {
  const body = box.querySelector<HTMLElement>('[data-k="sheet-body"]');
  const field = body && firstField(body);
  const { top, height } = box.getBoundingClientRect();
  return field && field.getBoundingClientRect().top < top + height / 2 ? field : null;
};
const useIsPhone = () => useSyncExternalStore(phone.on, phone.now, () => false);
/**
 * A sheet that comes in from an edge: details of a row, filters, a menu on phones. It can be swept away with a finger.
 * With `side="auto"` it comes from below on a phone.
 *
 * @example
 * <Sheet trigger={<Button>Filters</Button>} title="Filters" side="end"><FilterForm /></Sheet>
 */
export function Sheet(props: SheetProps) {
  const { title, children, actions, isBeside, pieces } = props;
  const say = useWords(enBasic);
  const isPhone = useIsPhone();
  const side = props.side === "auto" ? (isPhone ? "bottom" : "end") : (props.side ?? "end");
  const id = useId();
  const { isOpen, change, button, opener } = useTrigger(props);
  const leave = () => change(false);
  const swipe = useSwipe(side, leave);
  return (
    <>
      {button}
      <Window
        k="sheet"
        piece={pieces?.popup}
        {...{ isOpen, isBeside, opener }}
        onLeave={leave}
        first={fieldOfBody}
        aria-labelledby={id}
        data-side={side}
        {...swipe}
      >
        {side === "bottom" && <span data-k="sheet-handle" aria-hidden="true" />}
        <header data-k="sheet-head">
          <Bit as="h2" k="sheet-title" id={id} style={fit(title)} piece={pieces?.title}>
            {title}
          </Bit>
          <IconButton label={say("close")} look="solid" onClick={leave}>
            <IconClose />
          </IconButton>
        </header>
        <Bit k="sheet-body" piece={pieces?.body}>
          {children}
        </Bit>
        {actions && (
          <Bit k="sheet-actions" piece={pieces?.actions}>
            {actions}
          </Bit>
        )}
      </Window>
    </>
  );
}
