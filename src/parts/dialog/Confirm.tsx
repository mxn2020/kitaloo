import { AlertDialog as Base } from "@base-ui/react/alert-dialog";
import { type ReactElement, type ReactNode, useState } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { trouble } from "../../core/save";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { VEIL } from "../veil/veil";

export interface ConfirmProps {
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** The question: "Delete 3 invoices?" */
  title: ReactNode;
  /** What is lost and what stays. */
  lead?: ReactNode;
  /** The words on the button: "Delete invoices", never "OK". */
  doLabel: string;
  /** May take time; what it throws is shown and the window stays. */
  onDo: () => unknown;
  isDanger?: boolean;
  pieces?: Pieces<"popup">;
}
/**
 * Asks before something that cannot be undone. Where undoing is possible, do it at once and offer `toast` with "Undo".
 *
 * @example
 * <Confirm trigger={<Button kind="danger">Delete</Button>} title="Delete 3 invoices?" doLabel="Delete invoices" onDo={remove} isDanger />
 */
export function Confirm(props: ConfirmProps) {
  const { trigger, isOpen, onOpenChange, title, lead, doLabel, onDo, isDanger, pieces } = props;
  const say = useWords(enParts);
  const portal = usePortal();
  const [own, setOwn] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const change = (open: boolean) => {
    if (isBusy) return;
    setFault(undefined);
    setOwn(open);
    onOpenChange?.(open);
  };
  const run = async () => {
    setIsBusy(true);
    const wrong = await trouble(onDo, say("signal.bad"));
    setIsBusy(false);
    setFault(wrong);
    if (wrong) return;
    setOwn(false);
    onOpenChange?.(false);
  };
  return (
    <Base.Root open={isOpen ?? own} onOpenChange={change}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={portal}>
        <Base.Backdrop data-k={VEIL} />
        <Base.Popup {...bit("dialog", pieces?.popup)} data-size="small">
          <header data-k="dialog-head">
            <Base.Title data-k="dialog-title">{title}</Base.Title>
          </header>
          <div data-k="dialog-body">
            {lead && <Base.Description data-k="dialog-lead">{lead}</Base.Description>}
            {fault && (
              <p data-k="dialog-fault" role="alert">
                {fault}
              </p>
            )}
          </div>
          <div data-k="dialog-actions">
            <Base.Close render={<Button disabled={isBusy}>{say("cancel")}</Button>} />
            <Button kind={isDanger ? "danger" : "main"} isBusy={isBusy} onClick={() => void run()}>
              {doLabel}
            </Button>
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
