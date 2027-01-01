import type { ReactNode } from "react";
import { makePlace } from "../../core/place";

interface Shared {
  /** The question itself: "Delete 3 invoices?" */
  title: ReactNode;
  /** What happens, what is lost and what stays. */
  lead?: ReactNode;
  /** The words on the button: "Delete invoices", never "OK". */
  doLabel: string;
  /** The words on the other button. Default "Cancel". */
  cancelLabel?: string;
  /** Something is lost for good: the button looks like it. */
  isDanger?: boolean;
}
export interface ConfirmOptions extends Shared {
  /** Does it while the window is open. What it throws is shown there, and one can try again or leave. */
  onDo?: () => unknown;
}
export interface AskOptions extends Shared {
  /** What to write in the field. */
  label: string;
  hint?: ReactNode;
  placeholder?: string;
  /** What is in the field at first; it is selected, so that typing replaces it. */
  start?: string;
  /** At most so many characters. */
  most?: number;
  type?: "text" | "email" | "url" | "tel";
  isLong?: boolean;
  /** Nothing written is an answer too. */
  isOptional?: boolean;
  /** A sentence about what is wrong, or nothing. */
  check?: (words: string) => string | false | null | undefined;
  /** As with `confirm`, and it gets the words. */
  onDo?: (words: string) => unknown;
}
export interface Waiting {
  kind: "confirm" | "ask";
  options: Partial<AskOptions> & Shared;
  answer: (words: string | null) => void;
}
/** One question at a time; the next one waits for its turn. */
let line: readonly Waiting[] = [];
const watchers = new Set<() => void>();
const set = (next: readonly Waiting[]) => {
  line = next;
  for (const tell of watchers) tell();
};
export const place = makePlace();
export const nowAsked = (): Waiting | undefined => line[0];
export const watchLine = (tell: () => void) => {
  watchers.add(tell);
  return () => {
    watchers.delete(tell);
  };
};
function put(kind: Waiting["kind"], options: Waiting["options"]): Promise<string | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  return new Promise((done) => {
    const one: Waiting = {
      kind,
      options,
      answer: (words) => {
        if (!line.includes(one)) return;
        set(line.filter((other) => other !== one));
        done(words);
      },
    };
    set([...line, one]);
    // Nobody would ever answer. The cautious answer is no.
    setTimeout(() => {
      if (place.standing.length) return;
      console.error("kitaloo: confirm() and ask() need one <Questions /> in the app");
      one.answer(null);
    }, 1000);
  });
}
/**
 * Asks and waits for yes or no. Everything but the button itself means no: Escape, "Cancel", a press beside the window.
 * Needs one `<Questions />` in the app. Where undoing is possible, do it at once and offer `toast` with "Undo".
 *
 * @example
 * if (!(await confirm({ title: "Delete 3 invoices?", lead: "They are gone for good.", doLabel: "Delete invoices", isDanger: true }))) return;
 */
export const confirm = async (options: ConfirmOptions): Promise<boolean> =>
  (await put("confirm", options)) !== null;
/**
 * Asks for a few words and gives them back without spaces around them; null when the person leaves.
 *
 * @example
 * const name = await ask({ title: "Rename the list", label: "Name", start: list.name, doLabel: "Save name" });
 */
export const ask = (options: AskOptions): Promise<string | null> => put("ask", options);
