import { useState } from "react";
import { useValue } from "../../core/useValue";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconEye, IconEyeOff } from "../icon/icons";
import { TextField, type TextFieldProps } from "../text-field/TextField";
import { strengthOf } from "./strength";

export interface PasswordFieldProps extends Omit<TextFieldProps, "after" | "type"> {
  /** true where a password is chosen: shows how strong it is and lets the browser offer one. */
  isNew?: boolean;
  /** Things an attacker would try first: the mail address, the name. */
  ownWords?: readonly string[];
}
const NAMES = [
  "password.weak",
  "password.weak",
  "password.fair",
  "password.good",
  "password.strong",
] as const;
/**
 * A password with an eye to look at it. For a new one it shows honestly how hard it is to guess; nothing leaves the page.
 *
 * @example
 * <PasswordField label="New password" isNew value={password} onChange={setPassword} />
 */
export function PasswordField({
  isNew = false,
  ownWords,
  value,
  start = "",
  onChange,
  hint,
  ...rest
}: PasswordFieldProps) {
  const say = useWords(enParts);
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useValue(value, start, onChange);
  const strength = strengthOf(text, ownWords);
  const meter = isNew && text && (
    <span data-k="password-strength" data-strength={strength}>
      <span data-k="password-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((one) => (
          <i key={one} data-on={one <= strength || undefined} />
        ))}
      </span>
      <span role="status">{say(NAMES[strength])}</span>
    </span>
  );
  return (
    <TextField
      autoComplete={isNew ? "new-password" : "current-password"}
      autoCapitalize="none"
      spellCheck={false}
      {...rest}
      type={isOpen ? "text" : "password"}
      value={text}
      onChange={setText}
      hint={meter || hint || (isNew ? say("password.hint") : undefined)}
      after={
        <IconButton
          label={say(isOpen ? "password.hide" : "password.show")}
          aria-pressed={isOpen}
          size="small"
          look="solid"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <IconEyeOff /> : <IconEye />}
        </IconButton>
      }
    />
  );
}
