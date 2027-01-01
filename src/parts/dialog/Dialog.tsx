import { Dialog as Base } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode, useRef } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose } from "../icon/icons";
import { VEIL } from "../veil/veil";

export interface DialogProps {
  /** A button that opens it. Without one the app opens it with `isOpen`. */
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title: ReactNode;
  /** One or two sentences under the title; read aloud when it opens. */
  lead?: ReactNode;
  children?: ReactNode;
  /** Buttons at the lower edge, the main one last. They stay in sight while the middle scrolls. */
  actions?: ReactNode;
  size?: "small" | "normal" | "big";
  /** Pressing outside does not close it: for work that would be lost. */
  isSticky?: boolean;
  pieces?: Pieces<"popup" | "veil" | "title" | "body" | "actions">;
}
/**
 * A window for one decision or one short task. Focus stays inside and returns to where it was; on phones it lies at the
 * lower edge, where thumbs are.
 *
 * @example
 * <Dialog trigger={<Button>Rename</Button>} title="Rename project" actions={<Button kind="main">Save</Button>}>
 *   <TextField label="Name" />
 * </Dialog>
 */
export function Dialog({
  trigger,
  isOpen,
  onOpenChange,
  title,
  lead,
  children,
  actions,
  size = "normal",
  isSticky,
  pieces,
}: DialogProps) {
  const say = useWords(enParts);
  const portal = usePortal();
  const body = useRef<HTMLDivElement>(null);
  return (
    <Base.Root
      open={isOpen}
      onOpenChange={(open) => onOpenChange?.(open)}
      disablePointerDismissal={isSticky}
    >
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={portal}>
        <Base.Backdrop {...bit(VEIL, pieces?.veil)} />
        <Base.Popup
          {...bit("dialog", pieces?.popup)}
          data-size={size}
          // To the first field, if there is one; with a finger not, or the keys would cover the window at once.
          initialFocus={(by) =>
            (by !== "touch" && body.current?.querySelector<HTMLElement>(FIELDS)) || true
          }
        >
          <header data-k="dialog-head">
            <Base.Title {...bit("dialog-title", pieces?.title)}>{title}</Base.Title>
            <Base.Close
              render={
                <IconButton label={say("close")} look="solid">
                  <IconClose />
                </IconButton>
              }
            />
          </header>
          <Bit k="dialog-body" ref={body} piece={pieces?.body}>
            {lead && <Base.Description data-k="dialog-lead">{lead}</Base.Description>}
            {children}
          </Bit>
          {actions && (
            <Bit k="dialog-actions" piece={pieces?.actions}>
              {actions}
            </Bit>
          )}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
const FIELDS = "input:not([hidden], [type=hidden], :disabled), textarea, [role=combobox]";
