/**
 * Uses the example app as a person would, on a phone and on a computer, light and dark, in three languages: every page,
 * every state, the whole way from the door to a borrowed tool, and addresses nobody should write. Pictures of all of it
 * go to .pictures, for people to look at.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { type Language, WORDS } from "../../example/words";
import { looks } from "../../src/theme/looks/index";
import { root } from "../source";
import { axeCode } from "./axe";
import { type Bench, DESK, PHONE, PORT } from "./bench";

const AT = `http://localhost:${PORT}`;
const TO = join(root, ".pictures");
const SIGHTS: readonly {
  name: string;
  size: typeof DESK;
  mode: "light" | "dark";
  language: Language;
}[] = [
  { name: "phone-light-de", size: PHONE, mode: "light", language: "de" },
  { name: "phone-dark-nl", size: PHONE, mode: "dark", language: "nl" },
  { name: "desk-light-en", size: DESK, mode: "light", language: "en" },
  { name: "desk-dark-de", size: DESK, mode: "dark", language: "de" },
];
/** Addresses that are cut off, made up or meant to hurt: the page must stand, and nothing of them may run. */
const ODD = [
  "#/tools?kind=nothing&free=7&search=%E0%A4%A",
  `#/tools?search=${encodeURIComponent('<img src=x onerror="window.hurt=1">')}`,
  `#/tools/${"a".repeat(3000)}`,
  "#/tools/__proto__?kind=__proto__&constructor=1",
  "#//example.org/tools",
  "#/nowhere",
  "#javascript:window.hurt=1",
];

async function faultsOf(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const { axe } = window as unknown as { axe: typeof import("axe-core") };
    const { violations } = await axe.run(document, { resultTypes: ["violations"] });
    const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return [
      ...(wide > 1 ? [`${wide} px too wide`] : []),
      ...violations.flatMap(({ id, nodes }) =>
        nodes.map((one) => `${id}: ${one.html.slice(0, 120)}`),
      ),
    ];
  });
}
async function goThrough(bench: Bench, sight: (typeof SIGHTS)[number]): Promise<string[]> {
  const { name, size, mode, language } = sight;
  const word = WORDS[language];
  const out: string[] = [];
  const context = await bench.browser.newContext({
    viewport: size,
    locale: language,
    colorScheme: mode,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  await page.addInitScript("globalThis.__name = (one) => one");
  page.on("pageerror", (error) => out.push(`browser: ${error.message}`));
  const see = async (what: string) => {
    await page.waitForTimeout(250);
    await page.evaluate(axeCode);
    out.push(...(await faultsOf(page)).map((one) => `${what}: ${one}`));
    await page.screenshot({ path: join(TO, `example-${what}-${name}.png`) });
  };
  const button = (text: string) => page.getByRole("button", { name: text, exact: true });
  const tool = (text: string) => page.getByRole("link", { name: text }).first();
  try {
    await page.goto(`${AT}/example`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await see("start");
    await page.getByRole("link", { name: word["start.see"] }).click();
    await tool(word.hammer).waitFor();
    await see("list");

    // Filters stand in the address, and a fresh page reads them from there.
    await page.goto(`${AT}/example#/tools?kind=garden&free=1`);
    await page.reload();
    await tool(word.spade).waitFor();
    if (await tool(word.hammer).isVisible()) out.push("the filter in the address does not count");
    await see("filtered");
    await page.goto(`${AT}/example#/tools?search=zzzz`);
    await button(word["tools.all"]).click();

    // Whoever is not signed in is led there, comes back, and borrows.
    await tool(word.hammer).click();
    await see("sheet");
    await page.getByRole("link", { name: word["borrow.in"] }).click();
    await page.locator('input[type="email"]').fill("somebody@example.org");
    await page.locator('input[type="password"]').fill("short");
    await see("sign-in");
    await page.locator('input[type="password"]').press("Enter");
    await page.getByText(word["in.wrong"]).waitFor();
    await page.locator('input[type="password"]').fill("long enough for this");
    await page.locator('input[type="password"]').press("Enter");
    await tool(word.hammer).click();
    await button(word.borrow).click();
    await page.getByText(word.borrowed.replace("{tool}", word.hammer)).waitFor();
    await see("borrowed");

    await page.goto(`${AT}/example#/settings`);
    await button(word["set.save"]).click();
    await page.getByText(word["set.name.wrong"]).first().waitFor();
    await see("settings");
    await page.getByRole("radio", { name: word["set.broken"] }).click();
    await page.goto(`${AT}/example#/tools`);
    await page.getByText(word["tools.broken"]).waitFor();
    await see("broken");
    await page.goto(`${AT}/example#/settings`);
    await page.getByRole("radio", { name: word["set.empty"], exact: true }).click();
    await page.goto(`${AT}/example#/tools`);
    await page.getByText(word["tools.empty"]).waitFor();
    await see("empty");
    for (const odd of ODD) {
      await page.goto(`${AT}/example${odd}`);
      await page.getByRole("heading").first().waitFor();
      if (await page.evaluate(() => "hurt" in window)) out.push(`runs: ${odd}`);
    }
  } catch (error) {
    out.push(`stuck: ${String(error).slice(0, 400)}`);
    await page.screenshot({ path: join(TO, `stuck-${name}.png`) });
  }
  // The site around it, for the eye only.
  for (const path of ["", "parts/item-list", ...Object.keys(looks).map((one) => `looks/${one}`)]) {
    await page.goto(`${AT}/${path}`);
    await page.waitForTimeout(900);
    await page.screenshot({
      path: join(TO, `site-${path.replace("/", "-") || "home"}-${name}.png`),
      fullPage: path === "",
    });
  }
  await context.close();
  return out.map((one) => `example, ${name}: ${one}`);
}
export async function useTheExample(bench: Bench): Promise<string[]> {
  mkdirSync(TO, { recursive: true });
  const all = (await Promise.all(SIGHTS.map((one) => goThrough(bench, one)))).flat();
  console.log(`example: ${SIGHTS.length} ways through, ${all.length} faults`);
  return [...new Set(all)];
}
