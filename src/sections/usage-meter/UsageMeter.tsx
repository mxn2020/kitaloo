import { Meter } from "@base-ui/react/meter";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { enSections } from "../../words/en/sections";
import { useWords } from "../../words/useWords";

export interface UsageMeterProps {
  label: ReactNode;
  used: number;
  all: number;
  /** Writes both numbers: `(n) => sizeOf(n, "en")`. */
  say?: (value: number) => string;
  /** What to do when it runs out, or when it starts anew. */
  hint?: ReactNode;
  className?: string;
  pieces?: Pieces<"root" | "track" | "fill">;
}
/**
 * How much of an amount is used: storage, seats, drafts of the month. From 80 % on it says so in words too.
 *
 * @example
 * <UsageMeter label="Storage" used={3.2} all={5} say={(n) => `${n} GB`} />
 */
export function UsageMeter({
  label,
  used,
  all,
  say: write,
  hint,
  className,
  pieces,
}: UsageMeterProps) {
  const say = useWords(enSections);
  const { language } = useKit();
  const text = (value: number) => (write ? write(value) : value.toLocaleString(language));
  const part = all > 0 ? used / all : 1;
  const level = part >= 1 ? "full" : part >= 0.8 ? "near" : undefined;
  const words = say("usage.of", { used: text(used), all: text(all) });
  return (
    <Meter.Root
      {...bit("usage", pieces?.root, className ? { className } : undefined)}
      data-level={level}
      value={Math.min(used, all)}
      max={Math.max(all, 1)}
      getAriaValueText={() => words}
    >
      <Meter.Label data-k="usage-label">{label}</Meter.Label>
      <Meter.Value data-k="usage-value">{() => words}</Meter.Value>
      <Meter.Track {...bit("usage-track", pieces?.track)}>
        <Meter.Indicator {...bit("usage-fill", pieces?.fill)} />
      </Meter.Track>
      {(level || hint) && (
        <span data-k="usage-hint">
          {level && <strong>{say(`usage.${level}`)}</strong>} {hint}
        </span>
      )}
    </Meter.Root>
  );
}
