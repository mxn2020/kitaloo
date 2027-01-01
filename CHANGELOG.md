# Changes

Until 1.0 a minor version may rename things; each such change is listed here with what to do.

## 0.2.0

New

- `kitaloo/question`: `await confirm({ title, lead, doLabel, isDanger, onDo })` and `await ask({ title, label, doLabel, start, check, onDo })`. Put one `<Questions />` in the app. 7 kB, in the browser's own `<dialog>`; the focus starts on "Cancel" and returns to where it was
- Installing without npm: each release has the built package as one file
- `SignIn`: `start="code"` asks only for the address first, with the password as the second way; `here` says who is signed in and offers to go on or to change; `startAfresh` may answer `"leaving"`; throw `CodeStays` when the code was right and has to stay
- `Account`: `isProven` asks for the code before the window for a new address, a password or deleting opens; `needsOldPassword: false`, `removePassword`, `deleteNote`

Better

- `Select` and `Combobox` weigh 18 kB instead of 63, `Menu` 7 instead of 65, `ContextMenu` 7 instead of 66, `SplitButton` 10 instead of 68, `DataTable` 23 instead of 76. Their sheets lie in the browser's top layer and so also work inside a `<dialog>`
- `Dialog`, `Confirm`, `Sheet` and `CommandPalette` are the browser's own `<dialog>` too: 8 to 10 kB instead of 31 and more, above everything without a z-index. Messages and hints move into the topmost window, so they can be read and pressed there
- `Kit direction="rtl"` also turns the arrow keys, the line under tabs and the side of submenus
- The documentation for AIs writes types short, without folders of the computer it was made on
- In a `Dialog` with fields the focus starts on the first one, except after a tap with a finger
- Closing the question for a code is no longer reported as a fault

What to do

- The sheets of `Select`, `Combobox`, `Menu` and `ContextMenu` lie beside their button in the page and no longer in `kit-portal`. CSS of yours that looked for them there needs another selector; the `data-k` names are the same
- `Sheet` and `CommandPalette` have no `veil` of their own any more: the veil is `::backdrop`, its colour still `--k-veil-colour`. `pieces.veil` is gone
- CSS of yours for the bare element `dialog` now also reaches the windows of the kit: write `dialog:not([data-window])`
- Browsers from spring 2024 on are needed (`popover`)

## 0.1.0

First wave: theme engine, eight looks, 50 parts, 9 sets, 5 sections, 3 screens, three languages, website.
