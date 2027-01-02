import { enDesk } from "./desk";
import { enRows } from "./rows";
import { enTable } from "./table";
import { enTalk } from "./talk";

/** English words of the sets, all together: what a translation has to cover. */
export const enSets = { ...enDesk, ...enRows, ...enTable, ...enTalk } as const;
