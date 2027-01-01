/** Writes src/theme/base.css: the built-in values, worked out by the engine, so that no part needs a theme. */
import { writeFileSync } from "node:fs";
import { sprue } from "../src/theme/looks/sprue";
import { makeVars } from "../src/theme/make";

/** Without a theme the page's own font is used; a font the app does not load would only surprise. */
const vars = makeVars({
  ...sprue,
  type: { ...sprue.type, body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
});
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
