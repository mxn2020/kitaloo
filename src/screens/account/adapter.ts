export interface Device {
  id: string;
  /** "Safari on iPhone" */
  name: string;
  seenAt: Date;
  isHere?: boolean;
  isPhone?: boolean;
}
export interface AccountData {
  name: string;
  mail: string;
  hasPassword: boolean;
  devices: readonly Device[];
}
/**
 * Throw it when the last check of the person is too old for what they want to do. The screen mails a code, asks for it
 * and then does the same thing again by itself.
 */
export class ProveAgain extends Error {
  override name = "ProveAgain";
}
/** What the app does behind the account page. What is missing is not shown. */
export interface AccountAdapter {
  load: () => Promise<AccountData>;
  saveName?: (name: string) => Promise<unknown>;
  /** First a code to the NEW address, then the change. */
  mailCode?: (mail: string) => Promise<unknown>;
  changeMail?: (mail: string, code: string) => Promise<unknown>;
  /** `old` is null where there was none, and when it is not asked for. */
  savePassword?: (next: string, old: string | null) => Promise<unknown>;
  /** false: a fresh code stands in for the old password, so nobody who forgot it is stuck. Default true. */
  needsOldPassword?: boolean;
  removePassword?: () => Promise<unknown>;
  endDevice?: (id: string) => Promise<unknown>;
  endOthers?: () => Promise<unknown>;
  exportData?: () => Promise<unknown>;
  signOut: () => Promise<unknown>;
  deleteAccount?: () => Promise<unknown>;
  /**
   * Asked before the window for a step that hurts opens (new address, password, deleting): throw `ProveAgain` there, and
   * the code comes first. Without it the code comes when the step itself is refused.
   */
  isProven?: () => Promise<unknown>;
  /** For `ProveAgain`: mails a code to the known address, and takes it. */
  sendProof?: () => Promise<unknown>;
  prove?: (code: string) => Promise<unknown>;
}
