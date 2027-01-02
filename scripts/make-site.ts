/** Writes what the website needs from the source: the changes as data, a sitemap for search engines, robots.txt. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PAGES, SITE } from "../site/routes";
import { looks } from "../src/theme/looks/index";
import { root, units } from "./source";
import { stepsOf } from "./steps";

interface Group {
  kind?: "new" | "better" | "mended" | "todo";
  title: string;
  points: string[];
}
export interface MadeRelease {
  version: string;
  day?: string;
  lead?: string;
  groups: Group[];
}
const KINDS: Readonly<Record<string, Group["kind"]>> = {
  New: "new",
  Better: "better",
  Mended: "mended",
  "What to do": "todo",
};
/** Reads CHANGELOG.md: "## 1.2.3 (2027-01-02)", then a word on a line of its own, then points. */
function readChanges(text: string): MadeRelease[] {
  const out: MadeRelease[] = [];
  for (const line of text.split("\n").map((one) => one.trimEnd())) {
    const head = /^## (\d+\.\d+\.\d+)(?: \((\d{4}-\d{2}-\d{2})\))?$/.exec(line);
    if (head) {
      out.push({ version: head[1] ?? "", ...(head[2] ? { day: head[2] } : {}), groups: [] });
      continue;
    }
    const now = out.at(-1);
    if (!now || !line.trim()) continue;
    const point = /^- (.*)$/.exec(line)?.[1];
    if (point) now.groups.at(-1)?.points.push(point);
    else if (line in KINDS) now.groups.push({ kind: KINDS[line], title: line, points: [] });
    else if (!now.groups.length) now.lead = [now.lead, line].filter(Boolean).join(" ");
    else throw new Error(`CHANGELOG.md, ${now.version}: what is this line? ${line}`);
  }
  return out;
}
const changes = readChanges(readFileSync(join(root, "CHANGELOG.md"), "utf8"));
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  version: string;
};
if (changes[0]?.version !== version) {
  console.error(`CHANGELOG.md begins with ${changes[0]?.version}, package.json says ${version}`);
  process.exitCode = 1;
}
mkdirSync(join(root, "site/made"), { recursive: true });
writeFileSync(join(root, "site/made/changes.json"), `${JSON.stringify(changes, null, 2)}\n`);

/** The guide shows the very steps of the README that scripts/try-start.ts follows. */
const steps = Object.fromEntries(
  ["vite", "next"].map((name) => [
    name,
    stepsOf(readFileSync(join(root, "README.md"), "utf8"), name),
  ]),
);
writeFileSync(join(root, "site/made/start.json"), `${JSON.stringify(steps, null, 2)}\n`);

const addresses = [
  ...PAGES.map((one) => one.path),
  ...units.map((one) => `/parts/${one.name}`),
  ...Object.keys(looks).map((one) => `/looks/${one}`),
];
writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses
    .map((one) => `  <url><loc>${SITE}${one}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
writeFileSync(
  join(root, "public/robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /mcp\n\nSitemap: ${SITE}/sitemap.xml\n`,
);
console.log(`site: ${addresses.length} addresses, ${changes.length} versions`);
