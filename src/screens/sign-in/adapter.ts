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
   * one: stores, caches, drafts, open sockets. The safest way is to load the page anew.
   */
  startAfresh: (last: string) => void | Promise<void>;
  onDone: (who: SignedIn) => void;
}
/** One more way in: a passkey or the account of another service. */
export interface OtherWay {
  id: string;
  label: string;
  icon?: ReactNode;
  onChoose: () => unknown;
}
const KEY = "kitaloo.account";
const isText = (value: unknown): value is string => typeof value === "string";

/** Notes who is here now and lets the app start afresh when it is somebody else. */
export async function arrive(adapter: SignInAdapter, who: SignedIn): Promise<void> {
  const last = recall(KEY, isText);
  if (last !== undefined && last !== who.id) await adapter.startAfresh(last);
  keep(KEY, who.id);
  adapter.onDone(who);
}
export const looksLikeMail = (text: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(text.trim());
