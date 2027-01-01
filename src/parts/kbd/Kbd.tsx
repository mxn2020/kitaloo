import { useIsMac } from "../../core/context";

export interface KbdProps {
  /** "mod+k", "shift+enter", "esc". `mod` is ⌘ on Apple and Ctrl elsewhere. */
  keys: string;
  className?: string;
}
const APPLE: Readonly<Record<string, string>> = { mod: "⌘", alt: "⌥", shift: "⇧", ctrl: "⌃" };
const OTHER: Readonly<Record<string, string>> = {
  mod: "Ctrl",
  alt: "Alt",
  shift: "Shift",
  ctrl: "Ctrl",
};
const BOTH: Readonly<Record<string, string>> = {
  enter: "↵",
  esc: "Esc",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  backspace: "⌫",
  space: "␣",
};
/**
 * Keys to press, written as they stand on this person's keyboard.
 *
 * @example
 * <Kbd keys="mod+k" />
 */
export function Kbd({ keys, className }: KbdProps) {
  const names = useIsMac() ? APPLE : OTHER;
  return (
    <kbd data-k="kbd" className={className}>
      {keys.split("+").map((key) => (
        <span key={key}>{names[key] ?? BOTH[key] ?? key.toUpperCase()}</span>
      ))}
    </kbd>
  );
}
