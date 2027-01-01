import { Field as Base } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";

/** What every part with a value understands. */
export interface FieldShared {
  /** What is asked for. Needed by screen readers; `isLabelHidden` takes it from sight only. */
  label?: ReactNode;
  isLabelHidden?: boolean;
  /** A sentence that helps before anything is wrong. */
  hint?: ReactNode;
  /** What is wrong and how to repair it. Its presence turns the field red and is read aloud. */
  error?: ReactNode;
  /** Shows "optional" beside the label. Mark the few, not the many. */
  isOptional?: boolean;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** For forms and password managers. */
  name?: string;
  /** How the frame is drawn. Default: from the theme. */
  look?: PartLooks["field"];
}
export type FieldPiece = "root" | "label" | "hint" | "error" | "box" | "input";

export interface FieldProps extends FieldShared {
  children: ReactNode;
  className?: string;
  pieces?: Pieces<FieldPiece>;
  /** The label does not belong to one input (a group of choices): then it names the group. */
  isGroup?: boolean;
}
/**
 * Label, hint and error around any control, tied together for screen readers. All fields of the kit use it; take it
 * yourself for a control of your own.
 *
 * @example
 * <Field label="Signature" hint="Draw with the mouse or a finger"><SignaturePad /></Field>
 */
export function Field({
  label,
  isLabelHidden,
  hint,
  error,
  isOptional,
  isRequired,
  isDisabled,
  name,
  children,
  className,
  pieces,
  isGroup,
}: FieldProps) {
  const say = useWords(enParts);
  const words = (
    <>
      {label}
      {isOptional && <span data-k="field-optional">{say("optional")}</span>}
      {isRequired && (
        <span data-k="field-required" title={say("required")} aria-hidden="true">
          *
        </span>
      )}
    </>
  );
  return (
    <Base.Root
      {...bit("field", pieces?.root, className ? { className } : undefined)}
      name={name}
      disabled={isDisabled}
      invalid={Boolean(error)}
    >
      {label != null && (
        <Base.Label
          {...bit("field-label", pieces?.label)}
          data-hidden={isLabelHidden || undefined}
          {...(isGroup ? { nativeLabel: false, render: <div /> } : {})}
        >
          {words}
        </Base.Label>
      )}
      {children}
      {error ? (
        <Base.Error {...bit("field-error", pieces?.error)} match role="alert">
          {error}
        </Base.Error>
      ) : (
        hint && (
          <Base.Description {...bit("field-hint", pieces?.hint)} render={<div />}>
            {hint}
          </Base.Description>
        )
      )}
    </Base.Root>
  );
}

export interface FieldBoxProps {
  look?: PartLooks["field"];
  /** Goes before the input: an icon, a currency. */
  before?: ReactNode;
  after?: ReactNode;
  children: ReactNode;
  piece?: Pieces<"box">["box"];
  /** Grows with what is in it (tags, long text). */
  isTall?: boolean;
}
/** The frame around an input. A press anywhere in it goes to the input. */
export function FieldBox({ look, before, after, children, piece, isTall }: FieldBoxProps) {
  const drawn = useLook("field", look, "box");
  return (
    <Bit
      k="field-box"
      data-look={drawn}
      data-tall={isTall || undefined}
      piece={piece}
      onPointerDown={(event) => {
        const on = event.target as HTMLElement;
        if (on.closest("button, a, input, textarea, select, [tabindex]")) return;
        event.preventDefault();
        event.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus();
      }}
    >
      {before && <span data-k="field-before">{before}</span>}
      {children}
      {after && <span data-k="field-after">{after}</span>}
    </Bit>
  );
}
