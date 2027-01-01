/** Each unit alone must stay small. Most is for units that bring a calendar, a list or a window along. */
import { sizeOf } from "./sizes";
import { units } from "./source";

const MOST = { parts: 68, sets: 103, sections: 48, screens: 67 } as const;
let faults = 0;
let sum = 0;
for (const unit of units) {
  const { js, css } = await sizeOf(unit.name);
  const all = (js + css) / 1024;
  sum += all;
  if (all <= MOST[unit.level]) continue;
  faults++;
  console.error(`${unit.name}: ${all.toFixed(1)} kB is more than ${MOST[unit.level]}`);
}
console.log(
  `sizes: ${units.length} units, ${(sum / units.length).toFixed(1)} kB on average, ${faults} too large`,
);
if (faults) process.exitCode = 1;
