# Kitaloo

React 19 parts, sets and whole screens with one theme engine. Change a few values and everything follows, in light and dark.

- **68 units**: 51 parts, 9 sets (form, filter bar, table, command palette, composer, sortable list, wizard, diff, approval card), 5 sections and 3 screens (sign-in, account, plans)
- **Eight looks** that share no layout, and an engine that makes yours from two colours
- **Readable always**: the engine moves every colour until writing on it has 4.5:1, normal text 7:1
- **Plain CSS** in cascade layers; no Tailwind, no runtime styling
- Keyboard and screen reader behaviour from [Base UI](https://base-ui.com) (MIT)
- English, German and Dutch; right to left works

Not on npm yet, and names may still change until 1.0; [CHANGELOG.md](CHANGELOG.md) says what to do each time.

## Use it

```sh
npm install https://github.com/mxn2020/kitaloo/releases/download/v0.2.0/kitaloo-0.2.0.tgz
```

The file holds the built package; nothing is built on your side. Your lock file keeps its checksum.

```tsx
import { Kit } from "kitaloo/kit";
import { Button } from "kitaloo/button";

<Kit theme={{ name: "Mine", colour: { accent: "#0b5468", ground: "#f1f6f6" } }}>
  <Button kind="main">Send invoice</Button>
</Kit>;
```

Each unit is its own import and brings its own CSS. There is no import for everything.

Ask before something is lost, in your own look and not in the browser's:

```tsx
import { confirm, Questions } from "kitaloo/question"; // <Questions /> once in the app

if (await confirm({ title: "Delete 3 invoices?", doLabel: "Delete invoices", isDanger: true }))
  remove();
```

## Four ways to change the look

1. **Theme**: a `Theme` object in `<Kit theme>`, or `themeCss(theme)` as a CSS file. Its `looks` choose how parts are drawn: `button: "plate"`, `frame: "rail"`, `table: "cards"` …
2. **Values of one part**: `--k-button-corner: 999px` on any element around it.
3. **Pieces**: `pieces={{ label: "my-class" }}` or `pieces={{ popup: { render: <MyPaper /> } }}`; every piece also has a stable `data-k` name.
4. **Bare**: `kitaloo/bare/button` has the same behaviour and no CSS. Or copy the folder from `src`; the licence allows it.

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
npm run check       # rules, contrast, sizes, docs
npm run build       # the website into dist/site
npm run build:lib   # the package into dist/lib
npm run pack:lib    # the same as one file, dist/kitaloo-<version>.tgz, for a release
```

`src/entry`, `src/bare`, `src/theme/base.css` and `public/parts` are written by scripts from the source. A new part is a folder in `src/parts` with `Name.tsx`, `name.css` and `Name.example.tsx`; its comment becomes its documentation.

Rules: no `any`, at most 299 lines in a file, an effect returns a function or nothing, logical properties in CSS, sizes by container and not by screen.

## Licence

MIT, AVS Media. Base UI is MIT. The fonts on the website are under the SIL Open Font License and are not part of the package.
