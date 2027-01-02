import { enDesk } from "./desk";
import { enRows } from "./rows";
import { enTalk } from "./talk";

/** English words of the sets, all together: what a translation has to cover. */
export const enSets = { ...enDesk, ...enRows, ...enTalk } as const;
