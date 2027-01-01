import { useEffect, useState } from "react";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Button, type ButtonProps } from "../button/Button";
import { IconCheck, IconCopy } from "../icon/icons";

export interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "icon" | "children"> {
  /** What is copied; a function when it takes work to make. */
  text: string | (() => string);
  /** Words on the button. Default "Copy". */
  label?: string;
  /** Only the icon; the words are read aloud. */
  isIconOnly?: boolean;
}
/** Copies, also where the modern way is closed (old browsers, pages without https). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const isDone = document.execCommand("copy");
    area.remove();
    return isDone;
  }
}
/**
 * Copies a text and says so on the button itself.
 *
 * @example
 * <CopyButton text="npm install kitaloo" />
 */
export function CopyButton({ text, label, isIconOnly, ...rest }: CopyButtonProps) {
  const say = useWords(enParts);
  const [state, setState] = useState<"" | "done" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), 2400);
    return () => clearTimeout(timer);
  }, [state]);
  const words = state === "done" ? say("copy.done") : (label ?? say("copy.do"));
  return (
    <>
      <Button
        size="small"
        {...rest}
        icon={state === "done" ? <IconCheck /> : <IconCopy />}
        aria-label={isIconOnly ? words : undefined}
        title={isIconOnly ? words : undefined}
        onClick={() =>
          void copyText(typeof text === "function" ? text() : text).then((isDone) =>
            setState(isDone ? "done" : "failed"),
          )
        }
      >
        {isIconOnly ? null : words}
      </Button>
      <span data-k="copy-state" role="status" data-failed={state === "failed" || undefined}>
        {state === "done" ? say("copy.done") : state === "failed" ? say("copy.failed") : ""}
      </span>
    </>
  );
}
