# Changes

Until 1.0 a minor version may rename things; each such change is listed here with what to do.

## 0.6.0 (2027-01-02)

Assistants that had never seen the kit built small apps with it and wrote down where they stumbled. This version is the answer to their lists.

New

- `Beside`: a wide column and a narrow one that stays in sight, for a form with its summary or a list with its filters
- `Facts`: label and value, as a sum, as details or as tiles
- `Figures`: the few numbers one looks at first, each with its change, good or bad, and its course as a small line
- `SlotField`: one out of many short choices, such as the free times of a day; what is taken is struck through
- `RowsField`: rows inside a form, as many as needed, each value with its own fault; a removed row can be brought back
- `HoursField`: the opening hours of a week with breaks, and one day taken over for all
- `FilterBar` filters by amount: `{ kind: "amount", format }`, with one end open if you like
- `Column.format` writes numbers and days of a `DataTable` as you want them: `{ style: "currency", currency: "EUR" }`. `count` puts your own words in place of "200 rows", or none
- `Grid columns={3}`: never more beside each other, so three cards fill a wide page
- `Switch isLabelHidden`, and `useForm` gives `canRestore` and `restore`
- `isClosed` of a `DateField` may answer with a sentence: "Closed on Mondays". Before `min` and after `max` the field names the day
- `readNumber("1.250,50", "de")` from `kitaloo/number-field` for fields and cells of your own
- `hasUnsaved()` from `kitaloo/form` tells your router or sheet that something typed is not saved, and `form.look()` shows the faults without saving
- `DataTable page` and `onPage`: the app can hold the page, for the address or the way back. Days may be "2027-03-09" and follow `format`
- Every part's page, its JSON and `llms.txt` show the shapes of columns, options, filters and forms. `/parts/kit.json` and `/parts/theme.json` are new, and the search knows other names for things, in three languages
- The search field on the page of parts finds as well as the one for assistants: "star rating", "upload photo" and "chat bubble" found nothing there, now the best comes first.

Better

- The row with the button of `Form isSticky` is a sheet of its own and stands above the bar for thumbs
- "Undo changes" in a form can be taken back
- A filter with several choices looks like the other filters and says what is chosen
- With `onOpen` a press anywhere in a row of a `DataTable` opens it, not only on its first cell
- Long words in tables are parted with a hyphen, and a `Badge` in a cell stays in one piece
- German words that were stiff: "optional", "Einträge", "Keine Treffer", "Als CSV herunterladen" and more
- `Timeline hasTime` writes the time behind the day
- Arrows in the calendar also walk over closed days, and a screen reader says that they are closed
- Lists and tables in a tight `Card` begin where its title begins
- An amount of money in a narrow `NumberField` is shown in full; the two buttons make room for it
- A message does not cover the title or the buttons of an open sheet
- A sheet that begins with fields puts the focus into the first one, no longer on "Close", where the first space closed it
- In a form of two columns long text, rows and opening hours take the whole width
- After an action for chosen rows the focus stays in the table, and the box at the top says that it chooses the rows of this page
- Words of parts that you do not use are no longer loaded with those you do

Mended

- `Page` and a `DataTable` with pages on the same screen ruined each other: the page was centred and squeezed, and turned grey under the mouse
- A day that was typed into a `DateField` and is closed or cannot be read was lost without a word when the form was saved. Now the form leads to it, and a closed day is called closed
- A `NumberField` read "240,50" in English as 24,050 without a word. Marks of the other kind are now understood while they can only mean one thing; "1,250" stays a thousand and more
- A list of several choices in `FilterBar`, and every `Popover` low on a page, made the page jump to its end when it opened, and each choice was read aloud by the name of the filter
- A `DateField` could not read a month in words, not even the one it had written itself: "Mar 9, 2027"
- A `DateField` read the birthday 7.4.88 as 2088. Two digits are now a year of the last century when `max` or good sense say so
- On phones the bar for thumbs covered the save row of a form, and what the keys led to
- The chosen day of a calendar could hardly be read while the mouse was on it
- The CSV file had commas and decimal points in every language. Now it is written as spreadsheets expect it where the language is spoken. Days were those of Greenwich, often one too early; now they are those of the place, with the time if there is one
- "Filter" broke in two on phones when buttons stood beside it, and the sort button showed up where nothing could be sorted

What to do

- Nothing has to be changed: every name of 0.5.0 is still there
- If a program reads the CSV files of `DataTable` in a language with a decimal comma, it now gets semicolons. `toCsv(rows, columns)` without a language writes them as before
- A `NumberField` is no longer wider than 20rem. For the old width set `--k-number-field-width: none`

## 0.5.0 (2027-01-02)

Beauty by rules, a look from a colour and a typeface, and a first page that stands after five minutes.

New

- `brandTheme({ colour, font, voice })` from `kitaloo/theme`: a whole theme from the colour of a brand, the name of its typeface and "calm" or "loud". The kind of letters (plain, with serifs, slab, round, typewriter) decides how buttons, fields, lists and the frame are drawn. What comes back is a plain `Theme`. The editor on the website and `make_theme` for assistants know it too
- `Theme.texture`: lines, a grid or dots on the ground. `Theme.type.labels`: small labels plain, in capitals or italic
- `displayScript` also lies in `kitaloo/theme`, so that a server component may call it
- The README leads from an empty folder to a page, with Vite and with Next.js. The steps are followed word by word at every change, and the pages are opened
- New values: `--k-page-head-print`, `--k-page-head-pad`, `--k-card-head-pad`, `--k-card-head-rule`, `--k-badge-pad`, `--k-badge-rim`, `--k-tabs-rim`, `--k-place-on-shadow`

Better

- Colours are no longer stirred but turned: the soft tone of a green accent on a pink page is green and no longer grey. Lines, fields, shadows and the pictures of persons follow the same rule
- All eight looks were gone over, above all Counter, Index cards and Reading room
- A `Kit` that is the whole page reaches its edges and the bottom of the window without CSS of yours
- Only files that need the browser say "use client", so themes can be worked out on a server
- Buttons give way a little when they are pressed

Mended

- Long labels in the bar of a phone broke anywhere ("Ersatzteillage-r"). Now they part before a sound, with a hyphen, and never leave one or two letters alone
- The title of a page broke inside a word when buttons stood beside it, and in typewriter letters. Amounts in tables broke inside the number
- A themed `Kit` inside another one took over the other theme's `vars`

What to do

- Nothing has to be changed: every name of 0.4.0 is still there
- The eight looks have other colours and edges than before. To keep the look as it was, copy its file from 0.4.0 into your app and give it to `Kit`
- If you relied on the `vars` of an outer theme inside a `Kit` with a theme of its own, write them into the inner theme as well
- If the body of your page had its usual margin around the `Kit` on purpose, write `body { margin: 8px }`

## 0.4.0 (2027-01-02)

Two real apps were read to see what keeps them from being built with the kit. This version closes what was found.

New

- `stack`: `Stack`, `Row`, `Grid` and `Page`, so that a page stands without layout CSS of your own, and `text`: `Text` and `Title`
- `item-list`: a list of things to open, as rows or as tiles with pictures. It knows its four states: on its way, empty, there, and more to fetch. Themes choose its drawing with `looks.list`
- `Kit onGo={navigate}` hands every link inside to your router, also the links that the parts write themselves
- `writeFilters` and `readFilters`: the filters of `FilterBar` in the address, so that a list can be sent to somebody
- `displayScript()`: a few lines for the `<head>`, so that a dark page does not begin with a white flash
- `Sheet side="auto"`: from the side on a computer, from below on a phone
- `Button isOn` and `IconButton isOn`: a star or a filter that stays pressed, drawn in every look and read aloud
- `EmptyState kind="bad"` for what could not be fetched
- Values where only a CSS rule helped before: `--k-button-danger-ground`, `--k-button-quiet-line`, `--k-button-on-ground`, `--k-sheet-head-pad`, `--k-sheet-title-text`, `--k-sheet-body-pad`, `--k-dialog-title-text`, `--k-code-digit-ground`, `--k-code-digit-font`, `--k-toaster-side` and more on the pages of these parts
- A complete small app in the folder `example`, built only with the kit, to look at and to copy

Better

- What one, five and twenty units weigh is measured at the finished package for every change and stands in the guide
- Every example is drawn on a server first and taken over by the browser, for every change
- The website begins with 376 kB of script, where it was 405

Mended

- In a `RadioGroup` every choice was read aloud with the name of the group and never with its own. Now each has its own name, and no id is there twice, also in `Segments` and `Rating`
- Headings in letters of twice the size broke inside words on phones. Now they shrink until the longest word fits, and never below normal text
- The hint under a chosen card of a `RadioGroup` was too pale in the dark in four looks
- With large letters `ApprovalCard`, `Composer`, `SecretField`, `Rating`, `SignIn` and `PlanCards` were wider than a phone
- Short messages covered the bar for thumbs on phones. Now they stand above it, and a long word on their button no longer squeezes the message
- The last column of `DataTable` no longer has an empty heading

What to do

- Nothing has to be changed: every name of 0.3.0 is still there
- CSS of yours that reaches a choice as a direct child of `[data-k="radio-group"]`, `[data-k="segments"]` or `[data-k="rating"]` needs a space in place of `>`: an element without a box lies between them

## 0.3.0 (2027-01-02)

New

- Parts: `secret-field` (a key, hidden until wanted), `before-after`, `timeline`, `tree`
- Sets: `board` (cards between columns by mouse, finger and keys), `message-thread`, `checklist` (first steps), `display-settings` (light and dark, larger letters, less movement), `share-sheet`
- Sections: `page-foot`, `answers` (questions with a search), `changelog`, `status-board`
- Screens: `not-found` with `nearest` for names that are nearly right, `legal-page`, which names every detail nobody filled in, and `connect-ai`
- Words in French, Spanish, Italian, Portuguese and Arabic, beside English, German and Dutch. They were written by an AI and not yet read by people who grew up with them
- With the package installed, `npx kitaloo add button` copies the source of single parts into your app, and never writes over what you changed
- A door for assistants at `/mcp`: search parts, read one, make and check a theme
- `CommandPalette` takes `start`: the words in the field when it opens
- Icons: `IconGlobe`, `IconLink`, `IconShare`, `IconLetters`, `IconHalf`, `IconSpark`

Better

- `CommandPalette` puts commands whose label holds the typed words before those that only match by their hint

Mended

- `Kit language="de_AT"` with a low line, or a word that is no language, stopped the whole page. Now it is read as `de-AT`, or as English
- The hidden file fields of `FileDrop` and `Composer` have a name, so that checkers stop reporting them
- With larger letters the tools in the bar of `AppFrame` ran off the screen of a phone. Now they go below the name
- A very long word in the hint of a field or under the title of a page ran out of its box on phones. Now it breaks

What to do

- Nothing has to be changed: every name of 0.2.0 is still there
- If you keep your own translation as `const mine: Words`, it needs the new keys (`secret.*`, `board.*`, `thread.*` and so on); TypeScript names them. Given to `Kit` directly, missing words stay English

## 0.2.0 (2027-01-01)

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

## 0.1.0 (2027-01-01)

First wave: theme engine, eight looks, 50 parts, 9 sets, 5 sections, 3 screens, three languages, website.
