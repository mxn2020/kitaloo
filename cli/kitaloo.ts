#!/usr/bin/env node
/**
 * Copies the source of single parts into an app, for people who want to own it: npx kitaloo add button dialog
 * Nothing that is there already is written over unless --force says so.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

interface Unit {
  level: string;
  what: string;
  /** From the folder `source`, with everything the unit needs. */
  files: string[];
}
const source = fileURLToPath(new URL("./source/", import.meta.url));
const units = JSON.parse(readFileSync(join(source, "units.json"), "utf8")) as Record<string, Unit>;
const HELP = `kitaloo list                         all parts with one sentence each
kitaloo add <name> [<name> …]        copies parts into src/kit
   --to <folder>                     another folder inside this project
   --force                           writes over files you have changed
`;
const fail = (text: string): never => {
  console.error(text);
  process.exit(1);
};
function list(): void {
  let level = "";
  for (const [name, unit] of Object.entries(units)) {
    if (unit.level !== level) console.log(`\n${(level = unit.level)}`);
    console.log(`  ${name.padEnd(18)} ${unit.what}`);
  }
}
function add(args: readonly string[]): void {
  const names: string[] = [];
  let to = "src/kit";
  let isForced = false;
  for (let i = 0; i < args.length; i++) {
    const one = args[i] ?? "";
    if (one === "--force") isForced = true;
    else if (one === "--to") to = args[++i] ?? fail("--to needs a folder");
    else if (one.startsWith("-")) fail(`What is ${one}?\n\n${HELP}`);
    else names.push(one);
  }
  if (!names.length) fail(`Which part?\n\n${HELP}`);
  const unknown = names.filter((one) => !Object.hasOwn(units, one));
  if (unknown.length) fail(`There is no ${unknown.join(", ")}. All names: kitaloo list`);
  const here = process.cwd();
  const folder = resolve(here, to);
  if (folder !== here && !folder.startsWith(here + sep))
    fail("The folder must lie in this project");
  const files = [...new Set(names.flatMap((one) => units[one]?.files ?? []))];
  const changed: string[] = [];
  let written = 0;
  for (const file of files) {
    const text = readFileSync(join(source, file), "utf8");
    const path = join(folder, file);
    if (existsSync(path)) {
      if (readFileSync(path, "utf8") === text) continue;
      if (!isForced) {
        changed.push(relative(here, path));
        continue;
      }
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    written++;
  }
  console.log(`${written} files written to ${relative(here, folder) || "."}`);
  if (changed.length)
    console.log(`Left as you have them (--force writes over them):\n  ${changed.join("\n  ")}`);
  for (const one of names) console.log(`import … from "./${join(to, "entry", one)}"`);
  console.log("They need react 19 and: npm install @base-ui/react");
}
const [command = "help", ...rest] = process.argv.slice(2);
if (command === "list") list();
else if (command === "add") add(rest);
else if (/^(-h|--help|help)$/.test(command)) console.log(HELP);
else fail(`What is ${command}?\n\n${HELP}`);
