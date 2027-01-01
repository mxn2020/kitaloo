import type { ReactNode } from "react";
import { keep, recall } from "../../core/save";

/** Who came in. The id never changes, also when the mail address does. */
export interface SignedIn {
  id: string;
}
/**
 * What the app does behind the sign-in screen. Leave a way out and the screen does not offer it. Throw an `Error` with
 * a sentence people understand; it is shown as it is, and everything typed stays.
 */
export interface SignInAdapter {
  signIn?: (mail: string, password: string) => Promise<SignedIn>;
  /** Mails a code. Answer in the same way whether the address is known or not. */
  sendCode?: (mail: string) => Promise<unknown>;
  enterCode?: (mail: string, code: string) => Promise<SignedIn>;
  signUp?: (mail: string, password: string, name: string) => Promise<SignedIn>;
  /** The mailed code proves the person; then the new password counts. */
  newPassword?: (mail: string, code: string, password: string) => Promise<SignedIn>;
  /**
   * Runs before `onDone` when another account was used on this device until now. Empty here whatever belongs to the old
   * one: stores, caches, drafts, open sockets. The safest way is to load the page anew; answer "leaving" then, and
   * `onDone` is left out, so that nothing of the new person is shown on the old page.
   */
  startAfresh: (last: string) => void | "leaving" | Promise<void | "leaving">;
  onDone: (who: SignedIn) => void;
}
/** One more way in: a passkey or the account of another service. */
export interface OtherWay {
  id: string;
  label: string;
  icon?: ReactNode;
  onChoose: () => unknown;
}
/**
 * Throw it from `enterCode` when the code was right and something else has to happen first ("No connection"). The code
 * stays in its boxes, and a button tries it again.
 */
export class CodeStays extends Error {
  override name = "CodeStays";
}
/** Where storage is closed, at least this page remembers. */
let lastHere: string | undefined;
const KEY = "kitaloo.account";
const isText = (value: unknown): value is string => typeof value === "string";

/** Notes who is here now and lets the app start afresh when it is somebody else. */
export async function arrive(adapter: SignInAdapter, who: SignedIn): Promise<void> {
  const last = recall(KEY, isText) ?? lastHere;
  lastHere = who.id;
  // Noted before the page may go away, or it would start afresh again and again.
  keep(KEY, who.id);
  if (last !== undefined && last !== who.id) {
    let how: void | "leaving";
    try {
      how = await adapter.startAfresh(last);
    } catch (error) {
      // Not emptied: the next try has to do it again.
      lastHere = last;
      keep(KEY, last);
      throw error;
    }
    // The button stays busy until the new page is there.
    if (how === "leaving") return new Promise((done) => setTimeout(done, 15_000));
  }
  adapter.onDone(who);
}
export const looksLikeMail = (text: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(text.trim());
