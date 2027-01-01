/** Marks a floating sheet (menu, list, calendar); its drawing is the same everywhere. */
export const POPUP = { "data-popup": "" } as const;
/** Marks a row one can choose in such a sheet. */
export const OPTION = { "data-option": "" } as const;
/** Distance of a sheet from what it belongs to, and from the edge of the screen. */
export const PLACE = { sideOffset: 6, collisionPadding: 8 } as const;
