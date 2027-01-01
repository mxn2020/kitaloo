import { type ReactElement, type ReactNode, useId } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { useTrigger } from "../dialog/useTrigger";
import { Window } from "../dialog/Window";
import { IconButton } from "../icon-button/IconButton";
import { IconClose } from "../icon/icons";
import { useSwipe } from "./useSwipe";

export interface SheetProps {
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title: ReactNode;
  /** start and end are the sides in reading direction; bottom is for phones. */
  side?: "start" | "end" | "bottom";
  children: ReactNode;
  actions?: ReactNode;
  /** The page behind stays usable: for a list of filters or an inspector. */
  isBeside?: boolean;
  pieces?: Pieces<"popup" | "title" | "body" | "actions">;
}
/**
 * A sheet that comes in from an edge: details of a row, filters, a menu on phones. It can be swept away with a finger.
 *
 * @example
 * <Sheet trigger={<Button>Filters</Button>} title="Filters" side="end"><FilterForm /></Sheet>
 */
export function Sheet(props: SheetProps) {
  const { title, side = "end", children, actions, isBeside, pieces } = props;
  const say = useWords(enParts);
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
        aria-labelledby={id}
        data-side={side}
        {...swipe}
      >
        {side === "bottom" && <span data-k="sheet-handle" aria-hidden="true" />}
        <header data-k="sheet-head">
          <Bit as="h2" k="sheet-title" id={id} piece={pieces?.title}>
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
