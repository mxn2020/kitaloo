import { Button, type ButtonProps } from "../button/Button";

export interface IconButtonProps extends Omit<
  ButtonProps,
  "icon" | "after" | "isWide" | "children"
> {
  /** What it does, in words. It is read aloud and shown after a moment under the mouse. */
  label: string;
  /** The icon. */
  children: ButtonProps["icon"];
}
/**
 * A button that is only an icon. Use it where the icon is known to everybody, and always give the words.
 *
 * @example
 * <IconButton label="Delete row" onClick={remove}><IconTrash /></IconButton>
 */
export function IconButton({
  label,
  children,
  kind = "quiet",
  className,
  ...rest
}: IconButtonProps) {
  return (
    <Button
      {...rest}
      kind={kind}
      icon={children}
      aria-label={label}
      title={label}
      data-only-icon=""
      className={className}
    />
  );
}
