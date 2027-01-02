/** What the other scripts need to know about the source: which units there are, and what each one pulls in. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
export const src = join(root, "src");
export const LEVELS = ["parts", "sets", "sections", "screens"] as const;
export type Level = (typeof LEVELS)[number];
/** Folders that only help other parts; nobody imports them from outside. */
const HELPERS = new Set(["popup", "choice"]);
/** Files that stay inside their folder. */
const INSIDE = new Set([
  "Cell.tsx",
  "parts.tsx",
  "DeleteRow.tsx",
  "PasswordRow.tsx",
  "useWork.ts",
  "Window.tsx",
  "useTrigger.ts",
  "frame.ts",
  "QuestionField.tsx",
  "MenuSheet.tsx",
  "Bubble.tsx",
  "useCarry.ts",
  "KeyForm.tsx",
  "Control.tsx",
  "Course.tsx",
]);

export interface Unit {
  /** As it is imported: "text-field". */
  name: string;
  level: Level;
  folder: string;
  /** Modules with public exports. */
  files: string[];
}
const list = (folder: string) =>
  readdirSync(folder)
    .filter((one) => !one.startsWith("."))
    .sort();

export const units: readonly Unit[] = LEVELS.flatMap((level) =>
  list(join(src, level))
    .filter((name) => !HELPERS.has(name))
    .map((name) => {
      const folder = join(src, level, name);
      const files = list(folder)
        .filter((one) => /\.tsx?$/.test(one) && !INSIDE.has(one) && !one.includes(".example."))
        .map((one) => join(folder, one));
      return { name, level, folder, files };
    }),
);

/** Files a module imports from this project, side effects and types left out. */
function importsOf(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const [, clause, from] of text.matchAll(/^import\s+(type\s)?[^;]*?from\s+"(\.[^"]+)";/gms)) {
    if (clause || !from) continue;
    const base = resolve(dirname(file), from);
    const found = [`${base}.tsx`, `${base}.ts`].find(existsSync);
    if (found) out.push(found);
  }
  return out;
}
/** Everything a list of files needs, each once, what is needed first comes first. */
export function needed(files: readonly string[], seen = new Set<string>()): string[] {
  return files.flatMap((file) => {
    if (seen.has(file)) return [];
    seen.add(file);
    return [...needed(importsOf(file), seen), file];
  });
}
/** The CSS a unit needs: the built-in values, then that of every part inside it, its own at the end. */
export function cssOf(files: readonly string[]): string[] {
  const folders = [...new Set(needed(files).map(dirname))];
  const css = folders
    .filter((folder) => LEVELS.some((level) => folder.startsWith(join(src, level))))
    .flatMap((folder) =>
      list(folder)
        .filter((one) => one.endsWith(".css"))
        // The file named like its folder comes first, its additions after it.
        .sort((a, b) => Number(!isOwn(folder, a)) - Number(!isOwn(folder, b)))
        .map((one) => join(folder, one)),
    );
  return [join(src, "theme/base.css"), ...css];
}
const isOwn = (folder: string, file: string) => folder.endsWith(`/${file.replace(".css", "")}`);
export const fromSrc = (file: string) => relative(src, file);
export const pascal = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, __, one: string) => one.toUpperCase());
/** Every file a module needs to stand in another project: code, types and CSS. */
export function everyFile(file: string, seen = new Set<string>()): ReadonlySet<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  if (file.endsWith(".css")) return seen;
  for (const [, from = ""] of readFileSync(file, "utf8").matchAll(
    /(?:from|import)\s+"(\.[^"]+)"/g,
  )) {
    const base = resolve(dirname(file), from);
    const found = [base, `${base}.ts`, `${base}.tsx`].find(
      (one) => /\.\w+$/.test(one) && existsSync(one),
    );
    if (!found) throw new Error(`${relative(src, file)}: where is ${from}?`);
    everyFile(found, seen);
  }
  return seen;
}
