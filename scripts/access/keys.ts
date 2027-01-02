/**
 * Goes through every part by keys alone: each thing one can press must be reached by Tab or by arrows, must have a name
 * in the browser's accessibility tree, and must show that it has the focus. What opens must close with Escape and give
 * the focus back.
 */
import type { CDPSession, Page } from "playwright-core";
import { units } from "../source";
import { type Bench, DESK, share } from "./bench";

const MOST = 90;
interface Stop {
  n: number;
  html: string;
  /** An outline, a shadow or a border that is not there without the focus. */
  isSeen: boolean;
  opens: boolean;
}
/** Gives every element a number, so that two visits to the same one are known. */
const stopNow = (page: Page): Promise<Stop | null> =>
  page.evaluate(() => {
    const at = document.activeElement;
    if (!(at instanceof HTMLElement) || at === document.body || at.id === "bench-end") return null;
    const box = window as unknown as { stops?: WeakMap<Element, number>; stopCount?: number };
    box.stops ??= new WeakMap();
    let n = box.stops.get(at);
    if (n === undefined) {
      n = box.stopCount = (box.stopCount ?? 0) + 1;
      box.stops.set(at, n);
    }
    const html = at.outerHTML.replace(/\s+/g, " ").slice(0, 120);
    // Hours and minutes of one field: taking the focus away and back would lead to the hours again, for ever.
    if (at.hasAttribute("data-stop")) return { n, html, isSeen: true, opens: false };
    at.setAttribute("data-stop", String(n));
    /** The focus may be drawn by the element or by the frame around it. */
    const around = [
      at,
      at.parentElement,
      at.closest('[data-k="field-box"], [data-k="choice"], [data-k="composer"], [data-k="item"]'),
    ];
    const drawn = (one: Element) => {
      const { outlineStyle, outlineWidth, boxShadow, borderColor } = getComputedStyle(one);
      return `${outlineStyle} ${outlineWidth} ${boxShadow} ${borderColor}`;
    };
    const list = around.filter((one): one is HTMLElement => one instanceof HTMLElement);
    const withFocus = list.map(drawn);
    at.blur();
    const without = list.map(drawn);
    at.focus({ preventScroll: true });
    return {
      n,
      html,
      isSeen: withFocus.some((one, i) => one !== without[i]),
      opens: at.hasAttribute("aria-haspopup") && at.getAttribute("aria-expanded") !== "true",
    };
  });

/** Name and role of everything that can have the focus, as screen readers get them. */
async function namesIn(session: CDPSession): Promise<string[]> {
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  return nodes.flatMap((node) => {
    const canFocus = node.properties?.some((one) => one.name === "focusable" && one.value.value);
    const role = String(node.role?.value ?? "");
    if (node.ignored || !canFocus || ["RootWebArea", "main", "dialog"].includes(role)) return [];
    return String(node.name?.value ?? "").trim() ? [] : [`no name: role ${role}`];
  });
}
/** Radios and tabs of one group must not all be called the same. */
async function sameNames(session: CDPSession): Promise<string[]> {
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  const seen = new Map<string, number>();
  for (const node of nodes) {
    const role = String(node.role?.value ?? "");
    if (node.ignored || !["radio", "tab", "option"].includes(role)) continue;
    const key = `${role} "${String(node.name?.value ?? "")}"`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  return [...seen].filter(([, n]) => n > 1).map(([key, n]) => `${n} times ${key}`);
}
/** Two things with one id: then a label or a hint leads to the wrong one. */
const doubles = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((one) => one.id);
    return [...new Set(ids.filter((one, i) => ids.indexOf(one) !== i))].map(
      (one) => `id twice: ${one}`,
    );
  });
/** Pressable, in sight, and never reached: neither by Tab nor as part of a group that arrows move through. */
const missed = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea")]
      .filter((one) => {
        // Arrow keys in the field do what these do; digits belong to one field.
        if (one.matches('[tabindex="-1"]') && one.closest('[data-k="field"]')) return false;
        if (one.hasAttribute("data-length") || one.id.startsWith("bench-")) return false;
        if (one.hasAttribute("data-stop") || one.closest("[inert], [aria-hidden=true]"))
          return false;
        if (one.matches(":disabled, [aria-disabled=true], [type=file], [type=hidden]"))
          return false;
        const { width, height } = one.getBoundingClientRect();
        if (width < 3 || height < 3 || !one.checkVisibility({ visibilityProperty: true }))
          return false;
        const group = one.closest(
          '[role="radiogroup"], [role="tablist"], [role="menu"], [role="listbox"], [role="tree"], [role="grid"], [role="toolbar"], [role="group"][data-orientation]',
        );
        return !group?.querySelector("[data-stop]");
      })
      .map((one) => `never reached: ${one.outerHTML.replace(/\s+/g, " ").slice(0, 120)}`),
  );
/** Opens what is under the focus with Enter, looks at the names in it, and closes it with Escape. */
async function openIt(page: Page, session: CDPSession, stop: Stop): Promise<string[]> {
  // In a field that also takes words Enter is for the words.
  await page.keyboard.press(stop.html.startsWith("<input") ? "ArrowDown" : "Enter");
  await page.waitForTimeout(120);
  const inside = [...(await namesIn(session)), ...(await sameNames(session))];
  const isOpen = await page.evaluate(
    (n) =>
      document.querySelector(`[data-stop="${n}"]`)?.getAttribute("aria-expanded") === "true" ||
      document.querySelector("dialog[open], [data-open][role], :popover-open") !== null,
    stop.n,
  );
  if (!isOpen) return [`does not open: ${stop.html}`];
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  const after = await stopNow(page);
  return [
    ...inside.map((one) => `opened: ${one}`),
    ...(after?.n === stop.n ? [] : [`Escape does not lead back to: ${stop.html}`]),
  ];
}
async function walk(page: Page, session: CDPSession): Promise<{ faults: string[]; stops: number }> {
  const faults = [
    ...(await namesIn(session)),
    ...(await sameNames(session)),
    ...(await doubles(page)),
  ];
  const seen = new Set<number>();
  await page.focus("#bench-start");
  for (let i = 0; i < MOST; i++) {
    await page.keyboard.press("Tab");
    const stop = await stopNow(page);
    if (!stop) break;
    if (seen.has(stop.n)) {
      // Once around is the end; twice the same one in a row is a trap.
      // Hours and minutes are two stops in one field of the browser.
      if (stop.html.includes('type="time"')) continue;
      if ([...seen].at(-1) === stop.n) faults.push(`Tab does not lead on from: ${stop.html}`);
      break;
    }
    seen.add(stop.n);
    if (!stop.isSeen) faults.push(`focus is not to be seen: ${stop.html}`);
    if (stop.opens) faults.push(...(await openIt(page, session, stop)));
  }
  return { faults: [...faults, ...(await missed(page))], stops: seen.size };
}
export async function goByKeys(bench: Bench): Promise<string[]> {
  const pages = await Promise.all(Array.from({ length: 4 }, () => bench.open(DESK)));
  const out: string[] = [];
  let stops = 0;
  await share(units, pages.length, async (unit, hand) => {
    const one = pages[hand];
    if (!one) return;
    await one.show({ part: unit.name, look: "sprue", mode: "light" });
    await one.page.waitForTimeout(100);
    const session = await one.page.context().newCDPSession(one.page);
    const found = await walk(one.page, session);
    await session.detach();
    stops += found.stops;
    out.push(...new Set(found.faults.map((fault) => `${unit.name}: ${fault}`)));
  });
  console.log(`keys: ${units.length} units, ${stops} stops, ${out.length} faults`);
  return out.sort();
}
