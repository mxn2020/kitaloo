import { type ReactNode, useState } from "react";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { CopyButton } from "../copy-button/CopyButton";
import type { FieldPiece, FieldShared } from "../field/Field";
import type { Pieces } from "../../core/Bit";
import { IconButton } from "../icon-button/IconButton";
import { IconEye, IconEyeOff } from "../icon/icons";
import { TextField } from "../text-field/TextField";

export interface SecretFieldProps extends Omit<FieldShared, "isOptional" | "isRequired" | "label"> {
  label: ReactNode;
  /** The whole key. Left out where nobody can see it again: then only `end` is shown. */
  value?: string;
  /** The last signs of a key that is not shown any more: "x7Qp". */
  end?: string;
  /** It is shown this one time: a sentence says so. */
  isOnce?: boolean;
  /** With it a button makes a new key. */
  onRenew?: () => void;
  className?: string;
  pieces?: Pieces<FieldPiece>;
}
const DOTS = "••••••••••••";
/** The beginning says which key it is, the end tells it from its sisters. */
const masked = (value: string) =>
  value.length > 12 ? `${value.slice(0, 3)}${DOTS}${value.slice(-4)}` : DOTS;

/**
 * A key or token somebody has to take along: hidden until wanted, copied without showing it. Password managers leave
 * it alone.
 *
 * @example
 * <SecretField label="Key for the till" value={key} onRenew={renew} />
 */
export function SecretField(props: SecretFieldProps) {
  const { value, end = "", isOnce, onRenew, hint, ...rest } = props;
  const say = useWords(enWork);
  const [isOpen, setIsOpen] = useState(false);
  const shown = value === undefined ? DOTS + end : isOpen ? value : masked(value);
  return (
    <TextField
      {...rest}
      data-secret=""
      readOnly
      type="text"
      dir="ltr"
      autoComplete="off"
      spellCheck={false}
      data-1p-ignore=""
      data-lpignore="true"
      value={shown}
      onFocus={(event) => isOpen && event.currentTarget.select()}
      hint={hint ?? (isOnce ? say("secret.once") : undefined)}
      after={
        <>
          {value !== undefined && (
            <>
              <IconButton
                label={say(isOpen ? "secret.hide" : "secret.show")}
                aria-pressed={isOpen}
                size="small"
                look="solid"
                onClick={() => setIsOpen(!isOpen)}
              >
                {isOpen ? <IconEyeOff /> : <IconEye />}
              </IconButton>
              <CopyButton
                text={value}
                label={say("secret.copy")}
                isIconOnly
                kind="quiet"
                look="solid"
              />
            </>
          )}
          {onRenew && (
            <Button size="small" kind="quiet" look="solid" onClick={onRenew}>
              {say("secret.renew")}
            </Button>
          )}
        </>
      }
    />
  );
}
