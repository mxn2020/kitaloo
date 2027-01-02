import { type ReactNode, useEffect, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { trouble } from "../../core/save";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { IconCheck } from "../../parts/icon/icons";
import { enTalk } from "../../words/en/talk";
import { useWords } from "../../words/useWords";

export interface WizardStep {
  id: string;
  /** What is asked here: "Where does it go?" */
  title: string;
  /** One or two words for the row of steps. */
  short?: string;
  lead?: ReactNode;
  content: ReactNode;
  /** Runs before going on. Answer with a sentence to stay: "Choose at least one day." */
  check?: () => string | void | undefined | Promise<string | void | undefined>;
  canSkip?: boolean;
  /** Words on the button in place of "Continue". */
  nextLabel?: string;
}
export interface WizardProps {
  steps: readonly WizardStep[];
  /** After the last step. What it throws is shown and everything stays. */
  onDone: () => unknown;
  doneLabel?: string;
  /** The step to begin with, for instance from the address. */
  start?: string;
  onStep?: (id: string) => void;
  /** Level of the titles. Default 2. */
  level?: 1 | 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "steps" | "step" | "title" | "body" | "foot">;
}
/**
 * A longer task, one question at a time. Going back never loses anything; steps already done can be reached with one
 * press. The steps are content you pass, so their values stay yours.
 *
 * @example
 * <Wizard onDone={order} doneLabel="Order" steps={[
 *   { id: "what", title: "What do you need?", content: <Choice />, check: () => (!choice ? "Choose one." : undefined) },
 *   { id: "where", title: "Where does it go?", content: <Address /> },
 * ]} />
 */
export function Wizard(props: WizardProps) {
  const { steps, onDone, doneLabel, start, onStep, level = 2, className, pieces } = props;
  const say = useWords(enTalk);
  const title = useRef<HTMLHeadingElement>(null);
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      steps.findIndex((one) => one.id === start),
    ),
  );
  const [far, setFar] = useState(at);
  const [fault, setFault] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);
  const wasAt = useRef(at);
  useEffect(() => {
    if (wasAt.current === at) return;
    wasAt.current = at;
    // Screen readers hear the new question, and the page shows its beginning.
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: "nearest" });
  }, [at]);
  const step = steps[Math.min(at, steps.length - 1)];
  if (!step) return null;
  const isLast = at === steps.length - 1;
  const go = (to: number) => {
    setFault(undefined);
    setAt(to);
    setFar(Math.max(far, to));
    const next = steps[to];
    if (next) onStep?.(next.id);
  };
  const next = async () => {
    if (isBusy) return;
    setIsBusy(true);
    const wrong =
      (await trouble(() => step.check?.(), say("wizard.failed"))) ??
      (isLast ? await trouble(onDone, say("wizard.failed")) : undefined);
    setIsBusy(false);
    setFault(wrong);
    if (!wrong && !isLast) go(at + 1);
  };
  return (
    <Bit
      as="form"
      k="wizard"
      noValidate
      className={className}
      piece={pieces?.root}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void next();
      }}
    >
      <Bit
        as="ol"
        k="wizard-steps"
        piece={pieces?.steps}
        aria-label={say("wizard.step", { n: at + 1, all: steps.length })}
      >
        {steps.map((one, i) => (
          <Bit
            as="li"
            key={one.id}
            k="wizard-step"
            data-state={i === at ? "here" : i < at ? "done" : "ahead"}
            piece={pieces?.step}
          >
            <button
              type="button"
              disabled={i > far || isBusy}
              aria-current={i === at ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span data-k="wizard-number">{i < at ? <IconCheck size="1em" /> : i + 1}</span>
              <span data-k="wizard-short">{one.short ?? one.title}</span>
            </button>
          </Bit>
        ))}
      </Bit>
      <div data-k="wizard-page" key={step.id}>
        <p data-k="wizard-count">{say("wizard.step", { n: at + 1, all: steps.length })}</p>
        <Bit
          as={`h${level}`}
          k="wizard-title"
          ref={title}
          tabIndex={-1}
          style={fit(step.title)}
          piece={pieces?.title}
        >
          {step.title}
        </Bit>
        {step.lead && <p data-k="wizard-lead">{step.lead}</p>}
        <Bit k="wizard-body" piece={pieces?.body}>
          {step.content}
        </Bit>
      </div>
      {fault && <Banner kind="bad">{fault}</Banner>}
      <Bit k="wizard-foot" piece={pieces?.foot}>
        {at > 0 && (
          <Button disabled={isBusy} onClick={() => go(at - 1)}>
            {say("wizard.back")}
          </Button>
        )}
        <Button type="submit" kind="main" isBusy={isBusy}>
          {isLast ? (doneLabel ?? say("wizard.done")) : (step.nextLabel ?? say("wizard.next"))}
        </Button>
        {step.canSkip && !isLast && (
          <Button kind="quiet" disabled={isBusy} onClick={() => go(at + 1)}>
            {say("wizard.skip")}
          </Button>
        )}
      </Bit>
    </Bit>
  );
}
