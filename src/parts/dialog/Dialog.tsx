import { type ReactElement, type ReactNode, useId } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose } from "../icon/icons";
import { useTrigger } from "./useTrigger";
import { firstField, Window } from "./Window";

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
  pieces?: Pieces<"popup" | "title" | "body" | "actions">;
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
export function Dialog(props: DialogProps) {
  const { title, lead, children, actions, size = "normal", isSticky, pieces } = props;
  const say = useWords(enParts);
  const id = useId();
  const { isOpen, change, button, opener } = useTrigger(props);
  return (
    <>
      {button}
      <Window
        k="dialog"
        piece={pieces?.popup}
        {...{ isOpen, isSticky, opener }}
        onLeave={() => change(false)}
        first={firstField}
        aria-labelledby={id}
        aria-describedby={lead ? `${id}-lead` : undefined}
        data-size={size}
      >
        <header data-k="dialog-head">
          <Bit as="h2" k="dialog-title" id={id} style={fit(title)} piece={pieces?.title}>
            {title}
          </Bit>
          <IconButton label={say("close")} look="solid" onClick={() => change(false)}>
            <IconClose />
          </IconButton>
        </header>
        <Bit k="dialog-body" piece={pieces?.body}>
          {lead && (
            <div data-k="dialog-lead" id={`${id}-lead`}>
              {lead}
            </div>
          )}
          {children}
        </Bit>
        {actions && (
          <Bit k="dialog-actions" piece={pieces?.actions}>
            {actions}
          </Bit>
        )}
      </Window>
    </>
  );
}
