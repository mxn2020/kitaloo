/** Names, roles, ids and contrast of every part in every look, light and dark, as axe-core sees them. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { AxeResults } from "axe-core";
import { type LookName, looks } from "../../src/theme/looks/index";
import { units } from "../source";
import { type Bench, DESK, share } from "./bench";

export const axeCode = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);
/** Rules about whole pages: an example is only a piece of one. */
const OFF = ["region", "landmark-one-main", "page-has-heading-one", "landmark-main-is-top-level"];
/** These hold a whole page with its own main or its own first heading, and stand inside one here. */
const NESTED = [
  "landmark-no-duplicate-main",
  "landmark-unique",
  "landmark-no-duplicate-banner",
  "landmark-no-duplicate-contentinfo",
  "landmark-banner-is-top-level",
  "landmark-contentinfo-is-top-level",
  "landmark-complementary-is-top-level",
  "heading-order",
];

export async function lookWithAxe(bench: Bench): Promise<string[]> {
  const found = new Map<string, Set<string>>();
  const work = units.flatMap((unit) =>
    (Object.keys(looks) as LookName[]).flatMap((look) =>
      (["light", "dark"] as const).map((mode) => ({ part: unit.name, look, mode })),
    ),
  );
  const pages = await Promise.all(
    Array.from({ length: 4 }, async () => {
      const one = await bench.open(DESK);
      await one.page.evaluate(axeCode);
      return one;
    }),
  );
  await share(work, pages.length, async (what, hand) => {
    const one = pages[hand];
    if (!one) return;
    await one.show(what);
    const { violations } = await one.page.evaluate(
      async (rules): Promise<Pick<AxeResults, "violations">> => {
        const { axe } = window as unknown as { axe: typeof import("axe-core") };
        const { violations } = await axe.run(document, {
          resultTypes: ["violations"],
          rules: Object.fromEntries(rules.map((rule) => [rule, { enabled: false }])),
        });
        return { violations };
      },
      [...OFF, ...NESTED],
    );
    for (const { id, nodes } of violations)
      for (const node of nodes) {
        const why = (node.failureSummary ?? "").split("\n")[1]?.trim().slice(0, 170) ?? "";
        const key = `${what.part}: ${id}: ${node.html.slice(0, 110)} | ${why}`;
        found.set(key, (found.get(key) ?? new Set()).add(`${what.look} ${what.mode}`));
      }
  });
  const faults = pages.flatMap((one) => one.faults);
  console.log(`axe: ${work.length} pictures, ${found.size} faults`);
  return [
    ...[...found].map(([key, where]) => `${key} [${[...where].slice(0, 4).join(", ")}]`),
    ...[...new Set(faults)].map((one) => `browser: ${one}`),
  ];
}
