import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";
import type { Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useFirst } from "../../core/place";
import { trouble } from "../../core/save";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { Window } from "../dialog/Window";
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
  const isFirst = useFirst(place);
  const one = useSyncExternalStore(watchLine, nowAsked, () => undefined);
  const shown = useRef({ n: 0, one });
  // Two questions in a row are two windows, and one that goes away still shows its words.
  if (one && shown.current.one !== one) shown.current = { n: shown.current.n + 1, one };
  const { n, one: last } = shown.current;
  if (!isFirst || !last) return null;
  return <Question key={n} {...last} isOpen={one === last} piece={pieces?.popup} />;
}

interface QuestionProps extends Waiting {
  isOpen: boolean;
  piece: Pieces<"popup">["popup"];
}
function Question({ kind, options, answer, isOpen, piece }: QuestionProps) {
  const { title, lead, doLabel, cancelLabel, isDanger, start = "", isOptional, check } = options;
  const say = useWords(enParts);
  const box = useRef<HTMLDialogElement>(null);
  const [words, setWords] = useState(start);
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const [wrong, setWrong] = useState<string>();
  const isAsk = kind === "ask";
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
    <Window
      k="dialog"
      piece={piece}
      {...{ isOpen, box }}
      onLeave={leave}
      // What was written is not thrown away by a press beside the window.
      isSticky={isAsk && words !== start}
      first={(at) => {
        const to = at.querySelector<HTMLElement>("[data-first]");
        if (to instanceof HTMLInputElement || to instanceof HTMLTextAreaElement) to.select();
        return to;
      }}
      role={isAsk ? undefined : "alertdialog"}
      aria-labelledby="k-question-title"
      aria-describedby={lead ? "k-question-lead" : undefined}
      data-size="small"
      data-question={kind}
    >
      <form noValidate data-k="question-form" onSubmit={(event) => void go(event)}>
        <header data-k="dialog-head">
          <h2 data-k="dialog-title" id="k-question-title" style={fit(title)}>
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
    </Window>
  );
}
