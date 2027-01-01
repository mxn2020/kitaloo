/** Every pair of every look in both modes, and a few hundred colours nobody would choose. Run: npm run check */
import { toHex } from "../src/theme/colour";
import { coloursOf, pairsOf } from "../src/theme/colours";
import { looks } from "../src/theme/looks";
import { contrast } from "../src/theme/colour";
import type { Theme } from "../src/theme/types";

let faults = 0;
let count = 0;
function look(theme: Theme): void {
  for (const isDark of [false, true])
    for (const [name, colour, ground, least] of pairsOf(coloursOf(theme, isDark))) {
      count++;
      const has = contrast(colour, ground);
      if (has >= least) continue;
      faults++;
      if (faults < 30)
        console.error(
          `${theme.name} ${isDark ? "dark" : "light"}: ${name} ${has.toFixed(2)} < ${least} (${colour} on ${ground})`,
        );
    }
}
Object.values(looks).forEach(look);
for (let h = 0; h < 360; h += 15)
  for (const l of [0.1, 0.3, 0.5, 0.7, 0.9, 1])
    for (const ground of ["#ffffff", "#808080", "#b04a90", "#000000", "#ffe27a"]) {
      const accent = toHex({ l, c: 0.2, h });
      look({ name: `accent ${accent} on ${ground}`, colour: { accent, ground } });
    }
console.log(`contrast: ${count} pairs, ${faults} too weak`);
if (faults) process.exitCode = 1;
