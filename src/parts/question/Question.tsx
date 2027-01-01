import { type FormEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { useFirst } from "../../core/place";
import { trouble } from "../../core/save";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { WINDOW } from "../dialog/window";
import { nowAsked, place, type Waiting, watchLine } from "./questions";
import { QuestionField } from "./QuestionField";

export interface QuestionsProps {
  pieces?: Pieces<"popup">;
}
/**
 * The place where `confirm()` and `ask()` open their window; once in the app, near the end. It is the browser's own
 * `<dialog>`: nothing behind it can be reached, and the focus returns to where it was.
 *
 * @example
 * <Questions />
 */
export function Questions({ pieces }: QuestionsProps) {
  const portal = usePortal();
  const isFirst = useFirst(place);
  const one = useSyncExternalStore(watchLine, nowAsked, () => undefined);
  const keys = useRef({ n: 0, one });
  if (!isFirst || !one) return null;
  // Two questions in a row are two windows.
  if (keys.current.one !== one) keys.current = { n: keys.current.n + 1, one };
  return createPortal(
    <Question key={keys.current.n} {...one} piece={pieces?.popup} />,
    portal ?? document.body,
  );
}

function Question({ kind, options, answer, piece }: Waiting & { piece: Pieces<"x">["x"] }) {
  const { title, lead, doLabel, cancelLabel, isDanger, start = "", isOptional, check } = options;
  const say = useWords(enParts);
  const box = useRef<HTMLDialogElement>(null);
  const [words, setWords] = useState(start);
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const [wrong, setWrong] = useState<string>();
  const isAsk = kind === "ask";
  useLayoutEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    const before = document.activeElement;
    dialog.showModal();
    const first = dialog.querySelector<HTMLElement>("[data-first]");
    first?.focus();
    if (first instanceof HTMLInputElement || first instanceof HTMLTextAreaElement) first.select();
    return () => {
      dialog.close();
      // Some browsers only return the focus when it still lies in the window.
      if (before instanceof HTMLElement && before.isConnected)
        before.focus({ preventScroll: true });
    };
  }, []);
  const leave = () => {
    if (!isBusy) answer(null);
  };
  const go = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    const typed = words.trim();
    if (isAsk) {
      const bad = !typed && !isOptional ? say("question.empty") : check?.(typed) || undefined;
      setWrong(bad);
      if (bad) return void box.current?.querySelector<HTMLElement>("[data-first]")?.focus();
    }
    if (options.onDo) {
      setIsBusy(true);
      setFault(undefined);
      const bad = await trouble(async () => void (await options.onDo?.(typed)), say("signal.bad"));
      setIsBusy(false);
      if (bad) return setFault(bad);
    }
    answer(typed);
  };
  return (
    <dialog
      {...bit(WINDOW, piece)}
      ref={box}
      role={isAsk ? undefined : "alertdialog"}
      aria-labelledby="k-question-title"
      aria-describedby={lead ? "k-question-lead" : undefined}
      data-size="small"
      data-question={kind}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
      // Browsers may close it without asking, for instance at the second Escape in a row.
      onClose={() => (isBusy ? box.current?.showModal() : answer(null))}
      onKeyDown={(event) => {
        // A window below must not take the same Escape for itself.
        if (event.key === "Escape") event.nativeEvent.stopImmediatePropagation();
        event.stopPropagation();
      }}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (event.target !== box.current || (isAsk && words !== start)) return;
        const { left, right, top, bottom } = box.current.getBoundingClientRect();
        const { clientX: x, clientY: y } = event;
        if (x < left || x > right || y < top || y > bottom) leave();
      }}
    >
      <form noValidate data-k="question-form" onSubmit={(event) => void go(event)}>
        <header data-k="dialog-head">
          <h2 data-k="dialog-title" id="k-question-title">
            {title}
          </h2>
        </header>
        <div data-k="dialog-body">
          {lead && (
            <div data-k="dialog-lead" id="k-question-lead">
              {lead}
            </div>
          )}
          {isAsk && (
            <QuestionField
              options={options}
              value={words}
              error={wrong}
              onChange={(text) => {
                setWords(text);
                setWrong(undefined);
              }}
            />
          )}
          {fault && (
            <p data-k="dialog-fault" role="alert">
              {fault}
            </p>
          )}
        </div>
        <div data-k="dialog-actions">
          <Button onClick={leave} disabled={isBusy} {...(isAsk ? {} : { "data-first": "" })}>
            {cancelLabel ?? say("cancel")}
          </Button>
          <Button type="submit" kind={isDanger ? "danger" : "main"} isBusy={isBusy}>
            {doLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
