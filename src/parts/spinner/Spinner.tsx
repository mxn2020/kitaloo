import { useWords } from "../../words/useWords";
import { enParts } from "../../words/en/parts";

export interface SpinnerProps {
  /** Any CSS length. Default: as high as the writing. */
  size?: string;
  /** What is being waited for. Default: "Loading". Empty when the words stand beside it. */
  label?: string;
  className?: string;
}
/**
 * Something is on its way and nobody knows how long. Use `Skeleton` when the shape of the answer is known, `Progress`
 * when the part is known.
 *
 * @example
 * <Spinner label="Fetching invoices" />
 */
export function Spinner({ size = "1.25em", label, className }: SpinnerProps) {
  const say = useWords(enParts);
  const text = label ?? say("loading");
  return (
    <span
      data-k="spinner"
      className={className}
      style={{ width: size, height: size }}
      {...(text ? { role: "status", "aria-label": text } : { "aria-hidden": true })}
    />
  );
}
