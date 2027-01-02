/** Every pair of every look in both modes, and a few hundred colours nobody would choose. Run: npm run check */
import { toHex } from "../src/theme/colour";
import { coloursOf, pairsOf } from "../src/theme/colours";
import { brandTheme } from "../src/theme/brand";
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
// Every kind of brand, calm and loud, in all hues.
for (const font of ["Archivo", "Lora", "Zilla Slab", "Nunito", "Martian Mono"])
  for (const voice of ["calm", "loud"] as const)
    for (let h = 0; h < 360; h += 20)
      for (const l of [0.15, 0.45, 0.65, 0.9])
        look(
          brandTheme({ name: `${font} ${voice}`, colour: toHex({ l, c: 0.17, h }), font, voice }),
        );
console.log(`contrast: ${count} pairs, ${faults} too weak`);
if (faults) process.exitCode = 1;
