import { Progress as Base } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";

export interface ProgressProps {
  label: ReactNode;
  /** null while nobody knows how far it is. */
  value: number | null;
  max?: number;
  /** Words at the end in place of the percent: "4 of 12 files". */
  say?: string;
  className?: string;
  pieces?: Pieces<"root" | "track" | "fill" | "label" | "value">;
}
/**
 * How far something is. For an amount that is used up, such as storage, take `UsageMeter`.
 *
 * @example
 * <Progress label="Uploading film" value={64} />
 */
export function Progress({ label, value, max = 100, say, className, pieces }: ProgressProps) {
  const { language } = useKit();
  return (
    <Base.Root
      {...bit("progress", pieces?.root, className ? { className } : undefined)}
      value={value}
      max={max}
      locale={language}
      format={{ style: "percent" }}
      getAriaValueText={say ? () => say : undefined}
    >
      <Base.Label {...bit("progress-label", pieces?.label)}>{label}</Base.Label>
      <Base.Value {...bit("progress-value", pieces?.value)}>
        {() =>
          say ??
          (value === null ? "" : (value / max).toLocaleString(language, { style: "percent" }))
        }
      </Base.Value>
      <Base.Track {...bit("progress-track", pieces?.track)}>
        <Base.Indicator {...bit("progress-fill", pieces?.fill)} />
      </Base.Track>
    </Base.Root>
  );
}
