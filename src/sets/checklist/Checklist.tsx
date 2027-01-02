import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { Button } from "../../parts/button/Button";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconCheck, IconClose } from "../../parts/icon/icons";
import { Progress } from "../../parts/progress/Progress";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";

export interface ChecklistStep {
  id: string;
  title: ReactNode;
  /** What it brings, in one sentence. */
  text?: ReactNode;
  isDone: boolean;
  /** Words on the button that leads there: "Add a customer". */
  doLabel?: string;
  href?: string;
  onDo?: () => void;
}
export interface ChecklistProps {
  steps: readonly ChecklistStep[];
  /** Default "First steps". */
  title?: ReactNode;
  /** With it a cross takes the list away for good. Somebody who knows the app must be able to. */
  onHide?: () => void;
  /** In place of the steps when all are done. */
  ready?: ReactNode;
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "step">;
}
/**
 * First steps in a new app: what is done, and one button for what comes next. What the app can see by itself it ticks
 * itself; nobody has to tick anything.
 *
 * @example
 * <Checklist steps={[{ id: "bike", title: "Take in a bike", isDone: bikes > 0, doLabel: "Take one in", onDo: open }]} />
 */
export function Checklist(props: ChecklistProps) {
  const { steps, title, onHide, ready, level = 2, className, pieces } = props;
  const say = useWords(enWork);
  const all = steps.length;
  const done = steps.filter((one) => one.isDone).length;
  const next = steps.find((one) => !one.isDone)?.id;
  const Title = `h${level}` as const;
  return (
    <Bit as="section" k="checklist" className={className} piece={pieces?.root}>
      <header data-k="checklist-head">
        <Title style={fit(title ?? say("steps.title"))}>{title ?? say("steps.title")}</Title>
        {onHide && (
          <IconButton label={say("steps.hide")} look="solid" onClick={onHide}>
            <IconClose />
          </IconButton>
        )}
      </header>
      <Progress
        label={title ?? say("steps.title")}
        value={done}
        max={Math.max(1, all)}
        say={say("steps.done", { n: done, all })}
      />
      {all > 0 && done === all ? (
        <p data-k="checklist-ready" role="status">
          {ready ?? say("steps.ready")}
        </p>
      ) : (
        <ol data-k="checklist-steps">
          {steps.map((one) => (
            <Bit
              as="li"
              key={one.id}
              k="checklist-step"
              data-done={one.isDone || undefined}
              data-next={one.id === next || undefined}
              aria-current={one.id === next ? "step" : undefined}
              piece={pieces?.step}
            >
              <span data-k="checklist-mark">
                {one.isDone && <IconCheck size="1em" label={say("steps.is")} />}
              </span>
              <div data-k="checklist-body">
                <strong>{one.title}</strong>
                {one.text && !one.isDone && <p>{one.text}</p>}
              </div>
              {one.doLabel && !one.isDone && (
                <Button
                  size="small"
                  kind={one.id === next ? "main" : "plain"}
                  href={one.href}
                  onClick={one.onDo}
                >
                  {one.doLabel}
                </Button>
              )}
            </Bit>
          ))}
        </ol>
      )}
    </Bit>
  );
}
