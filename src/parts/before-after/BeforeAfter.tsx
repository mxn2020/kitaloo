import type { CSSProperties, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";

export interface BeforeAfterProps {
  /** The older state: a picture, a page, anything. Give both the same size. */
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  /** How much of the older one is seen, 0 to 100. */
  value?: number;
  start?: number;
  onChange?: (value: number) => void;
  /** What is compared, for screen readers. */
  label?: string;
  className?: string;
  pieces?: Pieces<"root" | "label" | "line">;
}
/**
 * Two states of the same thing on top of each other, with a line to pull between them. Mouse, finger and arrow keys
 * move it. For texts take `Diff`.
 *
 * @example
 * <BeforeAfter before={<img src="/old.jpg" alt="Rusty frame" />} after={<img src="/new.jpg" alt="Painted frame" />} />
 */
export function BeforeAfter(props: BeforeAfterProps) {
  const { before, after, beforeLabel, afterLabel, label, className, pieces } = props;
  const say = useWords(enWork);
  const [given, setAt] = useValue(props.value, props.start ?? 50, props.onChange);
  const at = Math.min(100, Math.max(0, Number.isFinite(given) ? given : 50));
  return (
    <Bit
      k="before-after"
      className={className}
      piece={pieces?.root}
      style={{ "--_at": `${at}%` } as CSSProperties}
    >
      <div data-k="before-after-side">{after}</div>
      <div data-k="before-after-side" data-old="">
        {before}
      </div>
      <Bit as="span" k="before-after-label" piece={pieces?.label} data-faint={at < 12 || undefined}>
        {beforeLabel ?? say("compare.before")}
      </Bit>
      <Bit
        as="span"
        k="before-after-label"
        piece={pieces?.label}
        data-end=""
        data-faint={at > 88 || undefined}
      >
        {afterLabel ?? say("compare.after")}
      </Bit>
      <input
        data-k="before-after-range"
        type="range"
        min={0}
        max={100}
        value={at}
        aria-label={label ?? say("compare.label")}
        aria-valuetext={say("compare.at", { n: Math.round(at) })}
        onChange={(event) => setAt(Number(event.target.value))}
      />
      <Bit as="span" k="before-after-line" aria-hidden="true" piece={pieces?.line} />
    </Bit>
  );
}
