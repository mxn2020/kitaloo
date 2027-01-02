/** Writes src/theme/base.css: the built-in values, worked out by the engine, so that no part needs a theme. */
import { writeFileSync } from "node:fs";
import { sprue } from "../src/theme/looks/sprue";
import { makeVars } from "../src/theme/make";

/** Without a theme the page's own font is used; a font the app does not load would only surprise. */
const { vars: _own, ...look } = sprue;
// What only Sprue does stays with Sprue; here it would reach every other look too.
const vars = makeVars({
  ...look,
  type: { ...look.type, body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
});
// Theme files written by 0.4 do not know this one yet; field.css then works it out from their own colours.
delete vars["--k-well"];
const lines = Object.entries(vars).map(([name, value]) => `    ${name}: ${value};`);
writeFileSync(
  new URL("../src/theme/base.css", import.meta.url),
  `/* Made by scripts/make-base.ts from src/theme/looks/sprue.ts. Do not edit by hand. */
@layer kitaloo.base, kitaloo.parts, kitaloo.sets;
@layer kitaloo.base {
  :where(:root, :host) {
${lines.join("\n")}
    --k-touch: 0px;
  }
  @media (pointer: coarse) {
    :where(:root, :host) {
      --k-touch: 44px;
    }
  }
  [data-k],
  [data-k]::before,
  [data-k]::after {
    box-sizing: border-box;
  }
  /* Where a long word may be parted (core/split.tsx): a hyphen that shows only at the end of a line. */
  [data-k="part"]::before {
    content: "\\00AD";
    content: "\\00AD" / "";
  }
  [data-k]:focus-visible {
    outline: var(--k-focus-width, 2px) solid var(--k-accent-ink);
    outline-offset: var(--k-focus-gap, 2px);
  }
  @media (prefers-reduced-motion: reduce) {
    [data-k],
    [data-k]::before,
    [data-k]::after {
      transition-duration: 1ms !important;
      animation-duration: 1ms !important;
      animation-iteration-count: 1 !important;
    }
  }
}
`,
);
console.log(`base.css: ${lines.length} values`);
