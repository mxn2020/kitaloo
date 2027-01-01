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
  /** `old` is null where there was none. */
  savePassword?: (next: string, old: string | null) => Promise<unknown>;
  endDevice?: (id: string) => Promise<unknown>;
  endOthers?: () => Promise<unknown>;
  exportData?: () => Promise<unknown>;
  signOut: () => Promise<unknown>;
  deleteAccount?: () => Promise<unknown>;
  /** For `ProveAgain`: mails a code to the known address, and takes it. */
  sendProof?: () => Promise<unknown>;
  prove?: (code: string) => Promise<unknown>;
}
