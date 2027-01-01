import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Bit, type Piece } from "../../core/Bit";
import { IconCheck } from "../icon/icons";
import { OPTION } from "./popup";

/** One thing to choose from. */
export interface Option<V extends string = string> {
  value: V;
  label: string;
  /** A second line that helps to decide. */
  hint?: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}
interface OptionsProps {
  id: string;
  k: string;
  label: string | undefined;
  options: readonly Option[];
  chosen: string | null;
  /** The row the keys are on; -1: none. */
  at: number;
  /** Moved by keys or letters: then the row comes into sight. */
  isFollowed: boolean;
  onAt: (at: number) => void;
  onChoose: (at: number) => void;
  isHeld?: () => boolean;
  piece?: Piece | undefined;
}
/** The rows of a list. The focus stays on the button or the input; `aria-activedescendant` tells where one is. */
export function Options(props: OptionsProps) {
  const { id, k, label, options, chosen, at, isFollowed, onAt, onChoose, isHeld, piece } = props;
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (isFollowed && at >= 0) list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at, isFollowed]);
  return (
    <div ref={list} id={id} data-k={`${k}-list`} role="listbox" aria-label={label}>
      {options.map((one, i) => (
        <Bit
          key={one.value}
          k={`${k}-option`}
          piece={piece}
          {...OPTION}
          id={`${id}-${i}`}
          role="option"
          aria-selected={one.value === chosen}
          aria-disabled={one.isDisabled || undefined}
          data-selected={one.value === chosen ? "" : undefined}
          data-highlighted={i === at ? "" : undefined}
          data-disabled={one.isDisabled ? "" : undefined}
          onPointerMove={(event) => event.pointerType === "mouse" && i !== at && onAt(i)}
          onPointerUp={(event) =>
            event.pointerType === "mouse" && isHeld?.() && !one.isDisabled && onChoose(i)
          }
          onClick={() => !one.isDisabled && onChoose(i)}
        >
          {one.icon}
          <span data-option-text="">
            {one.label}
            {one.hint && <small>{one.hint}</small>}
          </span>
          {one.value === chosen && (
            <span data-option-end="">
              <IconCheck />
            </span>
          )}
        </Bit>
      ))}
    </div>
  );
}
/** The next row one can choose, with the arrows; it stops at the ends. */
export function step(options: readonly Option[], from: number, by: number): number {
  const to = by > 0 ? 1 : -1;
  let last = from;
  for (let i = from + to, left = Math.abs(by); i >= 0 && i < options.length && left > 0; i += to) {
    if (options[i]?.isDisabled) continue;
    last = i;
    left--;
  }
  return last;
}
/** Where an arrow, Page or Home and End lead; null for other keys. The first arrow only shows where one is. */
export function byKey(
  options: readonly Option[],
  from: number,
  key: string,
  isOpen: boolean,
): number | null {
  const first = step(options, -1, 1);
  if (key === "Home") return first;
  if (key === "End") return step(options, options.length, -1);
  const by = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[key];
  if (!by) return null;
  if (from < 0) return by > 0 ? first : step(options, options.length, -1);
  return isOpen ? step(options, from, by) : from;
}
