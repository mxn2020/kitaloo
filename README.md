# Kitaloo

React 19 parts, sets and whole screens with one theme engine. Change a few values and everything follows, in light and dark.

- **93 units**: 61 parts, 17 sets (form, filter bar, item list, table, board, command palette, composer, message thread, wizard, share sheet …), 9 sections (app frame, page foot, plan cards, questions, changelog, status …) and 6 screens (sign-in, account, plans, connect an AI, legal page, not found)
- **Eight looks** that share no layout, and an engine that makes yours from one colour, a typeface and "calm" or "loud"
- **Readable always**: the engine moves every colour until writing on it has 4.5:1, normal text 7:1
- **Plain CSS** in cascade layers; no Tailwind, no runtime styling
- Keyboard and screen reader behaviour from [Base UI](https://base-ui.com) (MIT)
- English, German, Dutch, French, Spanish, Italian, Portuguese and Arabic; right to left works
- Assistants look things up by themselves: an MCP server at `https://kitaloo.avs-media.com/mcp`, and [llms.txt](https://kitaloo.avs-media.com/llms.txt), which also lies in the package. Every part has a page and a JSON file with its props and the shapes of what they take, for instance [/parts/data-table](https://kitaloo.avs-media.com/parts/data-table)

Not on npm yet, and names may still change until 1.0; [CHANGELOG.md](CHANGELOG.md) says what to do each time.

## From an empty folder to a page

These steps are followed word by word on GitHub at every change, in a fresh folder, and the page is opened afterwards. Should one of them not work for you, it is a fault of ours: please open an issue. You need Node 22 or newer.

<!-- start:vite -->

**1. Make an app and install the kit.** The second package is the typeface of the example; take any you like, or leave it out.

```sh
npm create vite@latest harbour -- --template react-ts --no-interactive
cd harbour
npm install
npm install https://github.com/mxn2020/kitaloo/releases/download/v0.6.0/kitaloo-0.6.0.tgz
npm install @fontsource-variable/archivo
```

**2. `src/main.tsx`**: write this in place of what is there. The line for `index.css` is gone on purpose: the sample rules of Vite lie outside a layer, and such rules are stronger than the kit.

```tsx
// src/main.tsx
import "@fontsource-variable/archivo/wdth.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**3. `src/look.ts`**: your look. The colour of your brand, the name of your typeface, and whether you are `calm` or `loud`. All else is worked out, for light and dark.

```ts
// src/look.ts
import { brandTheme } from "kitaloo/theme";

export const look = brandTheme({
  name: "Harbour",
  colour: "#0b5468",
  font: "Archivo",
  voice: "calm",
});
```

**4. `src/App.tsx`**: a whole page.

```tsx
// src/App.tsx
import { AppFrame } from "kitaloo/app-frame";
import { Badge } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { IconCalendar, IconHome, IconPlus } from "kitaloo/icon";
import { Item, ItemList } from "kitaloo/item-list";
import { Kit } from "kitaloo/kit";
import { PageHead } from "kitaloo/page-head";
import { Page } from "kitaloo/stack";
import { toast, Toaster } from "kitaloo/toast";
import { look } from "./look";

const places = [
  { id: "boats", label: "Boats", href: "/", icon: <IconHome /> },
  { id: "berths", label: "Berths", href: "/berths", icon: <IconCalendar /> },
];

export default function App() {
  return (
    <Kit theme={look} mode="system">
      <AppFrame brand="Harbour" places={places} here="boats">
        <Page>
          <PageHead
            title="Boats"
            lead="Two are in, one is out until Friday."
            actions={
              <Button kind="main" icon={<IconPlus />} onClick={() => toast("Berth 4 is free")}>
                New boat
              </Button>
            }
          />
          <ItemList label="Boats">
            <Item title="Marie" note="Berth 2" badge={<Badge kind="good">In</Badge>} />
            <Item title="Seeadler" note="Berth 7" badge={<Badge kind="good">In</Badge>} />
            <Item title="Oleander" note="Back on Friday" badge={<Badge kind="warn">Out</Badge>} />
          </ItemList>
        </Page>
      </AppFrame>
      <Toaster />
    </Kit>
  );
}
```

<!-- /start:vite -->

`npm run dev` shows it. `npm run build` packs it.

### A page drawn on a server

With Next.js. The look is worked out on the server; the parts say themselves that they also need the browser, so you write `"use client"` only where you use `useState` or `onClick`.

<!-- start:next -->

```sh
npx create-next-app@latest harbour-next --yes --ts --app --no-src-dir --no-tailwind --no-eslint --use-npm
cd harbour-next
npm install https://github.com/mxn2020/kitaloo/releases/download/v0.6.0/kitaloo-0.6.0.tgz
```

```tsx
// app/layout.tsx
import { Kit } from "kitaloo/kit";
import { brandTheme, displayScript } from "kitaloo/theme";
import type { ReactNode } from "react";

const look = brandTheme({ name: "Harbour", colour: "#c22f3d", font: "Georgia", voice: "calm" });

export const metadata = { title: "Harbour" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayScript() }} />
      </head>
      <body>
        <Kit theme={look} mode="system">
          {children}
        </Kit>
      </body>
    </html>
  );
}
```

```tsx
// app/page.tsx
import { AppFrame } from "kitaloo/app-frame";
import { Button } from "kitaloo/button";
import { IconHome } from "kitaloo/icon";
import { PageHead } from "kitaloo/page-head";
import { Page } from "kitaloo/stack";

export default function Boats() {
  return (
    <AppFrame
      brand="Harbour"
      places={[{ id: "boats", label: "Boats", href: "/", icon: <IconHome /> }]}
      here="boats"
    >
      <Page>
        <PageHead
          title="Boats"
          lead="Drawn on the server."
          actions={
            <Button kind="main" href="/new">
              New boat
            </Button>
          }
        />
      </Page>
    </AppFrame>
  );
}
```

<!-- /start:next -->

Another server with Vite: add `ssr: { noExternal: ["kitaloo"] }` to `vite.config.ts`. Node by itself cannot read the CSS that each part brings along; Vite can, once it packs the kit.

### What else you will need soon

Each unit is its own import and brings its own CSS. There is no import for everything.

Ask before something is lost, in your own look and not in the browser's:

```tsx
import { confirm, Questions } from "kitaloo/question"; // <Questions /> once in the app

if (await confirm({ title: "Delete 3 invoices?", doLabel: "Delete invoices", isDanger: true }))
  remove();
```

In German, with `1.250,50 €`, days as `9.3.2027` and a CSV file that Excel there opens without asking:

```tsx
import { de } from "kitaloo/words/de"; // also nl, fr, es, it, pt, ar

<Kit theme={look} mode="system" language="de" words={de}>
```

A page needs no layout CSS of its own: `Page`, `Stack`, `Row` and `Grid` from `kitaloo/stack`, `Text` and `Title` from `kitaloo/text`. `<Kit onGo={navigate}>` hands every link to your router.

| You want                                    | Take                                      |
| ------------------------------------------- | ----------------------------------------- |
| a form with its summary beside it, in sight | `<Beside isInSight side={…}>`             |
| label and value: details, a sum             | `Facts`                                   |
| the numbers of the day with their change    | `Figures`                                 |
| free times, sizes, amounts to choose from   | `SlotField`                               |
| a form that checks, keeps a draft, can undo | `Form` with `useForm`                     |
| order lines, children, prices inside a form | `RowsField`                               |
| opening hours of a week                     | `HoursField`                              |
| a table with pages, choice, CSV             | `DataTable`, above it `FilterBar`         |
| another frame than the theme chose          | `<AppFrame look="top">`: side, rail, page |

The folder [example](example) is a complete small app made only from the kit: start page, sign-in, a list with filters in the address, settings, and what is shown when something is empty or broken. Copy it to begin.

## What it weighs

<!-- weights -->

| units | script | style |
| ----- | ------ | ----- |
| 1     | 6.2    | 2.8   |
| 5     | 45.5   | 5.2   |
| 20    | 89.9   | 10.6  |
| 93    | 163.5  | 22.5  |

<!-- /weights -->

Packed with gzip, in kB, without React. Measured at the finished package for every pull request; a number that is no longer right stops the check. The first part brings the engine for themes along, and a part with a window or a list brings Base UI for it; the next one shares both.

## Four ways to change the look

1. **Theme**: a `Theme` object in `<Kit theme>`, or `themeCss(theme)` as a CSS file. Its `looks` choose how parts are drawn: `button: "plate"`, `frame: "rail"`, `table: "cards"` …
2. **Values of one part**: `--k-button-corner: 999px` on any element around it.
3. **Pieces**: `pieces={{ label: "my-class" }}` or `pieces={{ popup: { render: <MyPaper /> } }}`; every piece also has a stable `data-k` name.
4. **Bare**: `kitaloo/bare/button` has the same behaviour and no CSS. Or own the source: once the package is installed, `npx kitaloo add button dialog` copies it into `src/kit`, with everything it needs and nothing else.

**Your reset belongs in a layer.** Rules outside a layer beat the kit, also `* { padding: 0 }`:

```css
@layer reset, kitaloo;
@layer reset {
  * {
    margin: 0;
    padding: 0;
  }
}
```

## Work on it

```sh
npm run dev         # the website on port 5350
npm run check       # rules, contrast, sizes, docs, and that no name went missing
npm run access      # keys, names, contrast, large letters, server, example app; needs Chrome
npm run weigh       # after build:lib: what one, five and twenty units weigh
npm run keep        # after a release: remembers the names of this version
bash scripts/deploy.sh # publishes the website and looks at it afterwards; only a person runs it
npm run build       # the website into dist/site
npm run build:lib   # the package into dist/lib
npm run pack:lib    # the same as one file, dist/kitaloo-<version>.tgz, for a release
```

`src/entry`, `src/bare`, `src/theme/base.css` and `public/parts` are written by scripts from the source. A new part is a folder in `src/parts` with `Name.tsx`, `name.css` and `Name.example.tsx`; its comment becomes its documentation.

Rules: no `any`, at most 299 lines in a file, an effect returns a function or nothing, logical properties in CSS, sizes by container and not by screen.

The same checks run on GitHub for every pull request. Who is behind the website stands in `.env.local` on the computer that publishes (see `site/company.ts`); what is empty there is shown as missing on `/legal`.

## Licence

MIT, AVS Media. Base UI is MIT. The fonts on the website are under the SIL Open Font License and are not part of the package.
