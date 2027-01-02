/** Letters of twice the size on a phone, in German: nothing may run off the screen, and no heading may break inside a word. */
import { type LookName, looks } from "../../src/theme/looks/index";
import { units } from "../source";
import { type Bench, PHONE, share } from "./bench";

export async function lookForRoom(bench: Bench): Promise<string[]> {
  const out: string[] = [];
  const pages = await Promise.all(Array.from({ length: 4 }, () => bench.open(PHONE)));
  const work = units.flatMap((unit) =>
    (Object.keys(looks) as LookName[]).map((look) => ({ part: unit.name, look })),
  );
  await share(work, pages.length, async ({ part, look }, hand) => {
    const one = pages[hand];
    if (!one) return;
    await one.show({ part, look, mode: "light", language: "de", letters: 2 });
    const found = await one.page.evaluate(() => {
      const faults: string[] = [];
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (wide > 1) {
        const edge = document.documentElement.clientWidth + 1;
        const last = [...document.querySelectorAll("#root *")]
          .filter((one) => one.getBoundingClientRect().right > edge)
          .at(-1);
        faults.push(`${wide} px wider than the phone: ${last?.outerHTML.slice(0, 90) ?? "?"}`);
      }
      const heads = document.querySelectorAll('h1, h2, h3, h4, [data-k$="-title"]');
      for (const head of heads) {
        const walker = document.createTreeWalker(head, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode())
          for (const word of (node.textContent ?? "").matchAll(/[\p{L}\p{N}]+/gu)) {
            const range = document.createRange();
            range.setStart(node, word.index);
            range.setEnd(node, word.index + word[0].length);
            const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.top)));
            if (lines.size > 1)
              faults.push(`breaks inside "${word[0]}" of ${head.outerHTML.slice(0, 120)}`);
          }
      }
      // A label in the bar of a phone may be parted, but one or two letters never stand alone.
      for (const label of document.querySelectorAll<HTMLElement>('[data-k="place-label"]')) {
        if (!label.offsetParent) continue;
        const lines = new Map<number, string>();
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode())
          for (let at = 0; at < (node.textContent ?? "").length; at++) {
            const range = document.createRange();
            range.setStart(node, at);
            range.setEnd(node, at + 1);
            const top = Math.round(range.getClientRects()[0]?.top ?? 0);
            lines.set(top, (lines.get(top) ?? "") + (node.textContent?.[at] ?? ""));
          }
        const all = [...lines.values()].map((line) => line.trim());
        if (all.length > 1 && all.some((line) => line.length < 3))
          faults.push(`letters stand alone: ${all.join(" / ")}`);
        if (label.scrollWidth > label.clientWidth + 1)
          faults.push(`a label is cut off: ${all.join(" / ")}`);
      }
      return [...new Set(faults)];
    });
    out.push(...found.map((fault) => `${part}: ${fault} [${look}]`));
  });
  console.log(`room: ${work.length} pictures, ${out.length} faults`);
  return out.sort();
}
