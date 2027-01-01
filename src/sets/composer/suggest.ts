import type { ReactNode } from "react";

/** Somebody or something one can name with @, or a command after /. */
export interface Suggestion {
  /** What is written into the text, without the sign. */
  value: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  /** For commands: runs at once in place of writing it into the text. */
  onChoose?: () => void;
}
export interface Asked {
  sign: "@" | "/";
  typed: string;
  /** Where the sign stands. */
  from: number;
}
/** Is somebody writing a name or a command just before the caret? "/" only counts at the very beginning. */
export function askedAt(text: string, caret: number): Asked | null {
  const before = text.slice(0, caret);
  const command = /^\/([\p{L}\p{N}-]{0,30})$/u.exec(before);
  if (command) return { sign: "/", typed: command[1] ?? "", from: 0 };
  const name = /(?:^|[\s(])@([\p{L}\p{N}._-]{0,30})$/u.exec(before);
  if (!name) return null;
  const typed = name[1] ?? "";
  return { sign: "@", typed, from: caret - typed.length - 1 };
}
export function suggested(asked: Asked, all: readonly Suggestion[]): readonly Suggestion[] {
  const typed = asked.typed.toLocaleLowerCase();
  return all
    .filter((one) => `${one.value} ${one.label}`.toLocaleLowerCase().includes(typed))
    .slice(0, 8);
}
