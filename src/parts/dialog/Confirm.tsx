import { type ReactElement, type ReactNode, useId, useState } from "react";
import type { Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { trouble } from "../../core/save";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { useTrigger } from "./useTrigger";
import { Window } from "./Window";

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
  const { title, lead, doLabel, onDo, isDanger, pieces } = props;
  const say = useWords(enBasic);
  const id = useId();
  const { isOpen, change, button, opener } = useTrigger(props);
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const leave = () => {
    if (isBusy) return;
    change(false);
    setFault(undefined);
  };
  const run = async () => {
    setIsBusy(true);
    const wrong = await trouble(onDo, say("signal.bad"));
    setIsBusy(false);
    setFault(wrong);
    if (!wrong) change(false);
  };
  return (
    <>
      {button}
      <Window
        k="dialog"
        piece={pieces?.popup}
        {...{ isOpen, opener }}
        onLeave={leave}
        first={(box) => box.querySelector<HTMLElement>("[data-first]")}
        role="alertdialog"
        aria-labelledby={id}
        aria-describedby={lead ? `${id}-lead` : undefined}
        data-size="small"
      >
        <header data-k="dialog-head">
          <h2 data-k="dialog-title" id={id} style={fit(title)}>
            {title}
          </h2>
        </header>
        <div data-k="dialog-body">
          {lead && (
            <div data-k="dialog-lead" id={`${id}-lead`}>
              {lead}
            </div>
          )}
          {fault && (
            <p data-k="dialog-fault" role="alert">
              {fault}
            </p>
          )}
        </div>
        <div data-k="dialog-actions">
          <Button data-first="" disabled={isBusy} onClick={leave}>
            {say("cancel")}
          </Button>
          <Button kind={isDanger ? "danger" : "main"} isBusy={isBusy} onClick={() => void run()}>
            {doLabel}
          </Button>
        </div>
      </Window>
    </>
  );
}
