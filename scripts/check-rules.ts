/** The house rules, read from the source: lines, `any`, effects, languages of CSS, names that do not belong in public. */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { root } from "./source";

const faults: string[] = [];
const files = ["src", "site", "scripts", "bench", "example", "worker", "cli"].flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .filter((one) => /\.(tsx?|css)$/.test(one) && !/(^|\/)\._/.test(one))
    .map((one) => join(root, folder, one)),
);
const isVoid = (node: ts.Node) =>
  ts.isVoidExpression(node) || (ts.isIdentifier(node) && node.text === "undefined");
const isFunction = (node: ts.Node): boolean =>
  ts.isArrowFunction(node) ||
  ts.isFunctionExpression(node) ||
  (ts.isParenthesizedExpression(node) && isFunction(node.expression));

/**
 * An effect may return a function or nothing. `() => box.scrollTo(0)` looks harmless and returns a promise in some
 * browsers; React then calls that promise when it cleans up, and the page goes blank.
 */
function checkEffect(call: ts.CallExpression, say: (node: ts.Node, text: string) => void): void {
  const [work] = call.arguments;
  if (!work || !(ts.isArrowFunction(work) || ts.isFunctionExpression(work))) return;
  if (work.modifiers?.some((one) => one.kind === ts.SyntaxKind.AsyncKeyword))
    say(work, "an async effect returns a promise");
  if (!ts.isBlock(work.body)) {
    if (!isVoid(work.body) && !isFunction(work.body))
      say(work, "effect returns something: use { }");
    return;
  }
  const look = (node: ts.Node): void => {
    if (ts.isFunctionLike(node)) return;
    if (ts.isReturnStatement(node) && node.expression)
      if (!isVoid(node.expression) && !isFunction(node.expression))
        say(node, "effect returns something that is not plainly a function");
    ts.forEachChild(node, look);
  };
  ts.forEachChild(work.body, look);
}
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const name = relative(root, file);
  const lines = text.split("\n").length - 1;
  if (lines > 299) faults.push(`${name}: ${lines} lines`);
  if (file.endsWith(".css")) {
    for (const [hit] of text.matchAll(/^\s*(margin|padding|border)-(left|right)\b.*$/gm))
      faults.push(`${name}: not for right-to-left: ${hit.trim()}`);
    continue;
  }
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const say = (node: ts.Node, what: string) =>
    faults.push(
      `${name}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${what}`,
    );
  const walk = (node: ts.Node): void => {
    if (node.kind === ts.SyntaxKind.AnyKeyword) say(node, "any");
    if (
      ts.isCallExpression(node) &&
      /^use(Layout|Insertion)?Effect$/.test(node.expression.getText(source))
    )
      checkEffect(node, say);
    ts.forEachChild(node, walk);
  };
  walk(source);
  if (name.startsWith("worker/") && text.includes("import.meta.env"))
    faults.push(`${name}: import.meta.env`);
}
for (const one of faults) console.error(one);
console.log(`rules: ${files.length} files, ${faults.length} faults`);
if (faults.length) process.exitCode = 1;
