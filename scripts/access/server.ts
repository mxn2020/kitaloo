/** Every part is drawn on a server first, and the browser takes it over: nothing may fail, flicker or be drawn twice. */
import { units } from "../source";
import { type Bench, DESK } from "./bench";

export async function takeOverFromServer(bench: Bench): Promise<string[]> {
  const { write } = (await bench.server.ssrLoadModule(
    "/bench/server.tsx",
  )) as typeof import("../../bench/server");
  const out: string[] = [];
  const { page, faults } = await bench.open(DESK);
  for (const unit of units)
    for (const language of ["en", "de"] as const) {
      const what = { part: unit.name, look: "sprue", mode: "light", language } as const;
      try {
        const html = await write(what);
        if (html.length < 200) out.push(`${unit.name}: the server writes nothing`);
        const found = await page.evaluate(([one, text]) => window.takeOver(one, text), [
          what,
          html,
        ] as const);
        out.push(...found.map((one) => `${unit.name}: ${one}`));
      } catch (error) {
        out.push(`${unit.name}: ${String(error).slice(0, 300)}`);
      }
    }
  console.log(`server: ${units.length} units, ${out.length} faults`);
  return [...new Set([...out, ...faults.map((one) => `browser: ${one}`)])];
}
