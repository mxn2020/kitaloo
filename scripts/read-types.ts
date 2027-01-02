/** Reads what a unit offers from its TypeScript: components, props with types, defaults and comments, functions. */
import { dirname } from "node:path";
import ts from "typescript";
import { join } from "node:path";
import { units as allUnits, root, type Unit } from "./source";

export interface PropDoc {
  name: string;
  type: string;
  isRequired: boolean;
  default?: string;
  what: string;
}
export interface PartDoc {
  name: string;
  what: string;
  /** Examples in the comment: the shortest way to use it. */
  short: string[];
  props: PropDoc[];
  /** The HTML element whose own attributes go through. */
  alsoTakes?: string;
}
export interface FunctionDoc {
  name: string;
  signature: string;
  what: string;
  short: string[];
}
/** A type as it is written in the source, with its comments: what the value of a prop has to look like. */
export interface ShapeDoc {
  name: string;
  /** The unit to import it from, when it is another one. */
  from?: string;
  text: string;
}
const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile).config,
  ts.sys,
  root,
);
const program = ts.createProgram(config.fileNames, config.options);
const checker = program.getTypeChecker();
/** Types written out by TypeScript can hold `import("/folder/of/this/computer/…").`; nobody outside needs that. */
const clean = (text: string) => text.replace(/import\("[^"]*"\)\./g, "");
const FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias;

const textOf = (symbol: ts.Symbol) =>
  ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\s*\n\s*/g, " ")
    .trim();
const ours = (symbol: ts.Symbol) =>
  symbol.declarations?.some((one) => !one.getSourceFile().fileName.includes("node_modules")) ??
  false;

function defaultsOf(node: ts.FunctionDeclaration | ts.ArrowFunction): Map<string, string> {
  const out = new Map<string, string>();
  const take = (pattern: ts.BindingName | undefined) => {
    if (!pattern || !ts.isObjectBindingPattern(pattern)) return;
    for (const one of pattern.elements)
      if (one.initializer)
        out.set((one.propertyName ?? one.name).getText(), one.initializer.getText());
  };
  take(node.parameters[0]?.name);
  // Long components open their props in the first lines of the body.
  for (const line of node.body && ts.isBlock(node.body) ? node.body.statements : [])
    if (ts.isVariableStatement(line))
      for (const one of line.declarationList.declarations)
        if (one.initializer?.getText() === "props") take(one.name);
  return out;
}
/** Long unions of one type's name are kept as the name; what people must write is spelled out. */
function typeOf(symbol: ts.Symbol, at: ts.Node): string {
  const declared = symbol.declarations?.[0];
  if (declared && ts.isPropertySignature(declared) && declared.type) {
    const text = declared.type.getText().replace(/\s+/g, " ");
    // An indexed type says nothing to a reader: PartLooks["button"].
    if (!text.includes('["')) return text;
  }
  const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, at));
  return clean(checker.typeToString(type, at, FORMAT));
}
function propsOf(node: ts.FunctionDeclaration | ts.ArrowFunction): {
  props: PropDoc[];
  alsoTakes?: string;
} {
  const parameter = node.parameters[0];
  if (!parameter) return { props: [] };
  const type = checker.getTypeAtLocation(parameter);
  const defaults = defaultsOf(node);
  const all = type.getProperties();
  const props = all.filter(ours).map((one): PropDoc => {
    const given = defaults.get(one.name);
    return {
      name: one.name,
      type: typeOf(one, parameter),
      isRequired: !(one.flags & ts.SymbolFlags.Optional),
      ...(given && given !== "NONE" ? { default: given } : {}),
      what: textOf(one),
    };
  });
  props.sort((a, b) => Number(b.isRequired) - Number(a.isRequired));
  const source = parameter.type?.getText().split("<")[0];
  const native = all.some((one) => one.name === "onPointerDown" && !ours(one));
  return { props, ...(native ? { alsoTakes: elementOf(source) } : {}) };
}
const elementOf = (name = "") =>
  /Link/.test(name)
    ? "a"
    : /Card/.test(name)
      ? "section"
      : /Area/.test(name)
        ? "textarea"
        : /Button/.test(name)
          ? "button"
          : /Field|Input|Box/.test(name)
            ? "input"
            : "div";

/** `function Row()` and `const Row = () =>` are both components. */
const partIn = (node: ts.Node): ts.FunctionDeclaration | ts.ArrowFunction | undefined =>
  ts.isFunctionDeclaration(node)
    ? node
    : ts.isVariableDeclaration(node) && node.initializer && ts.isArrowFunction(node.initializer)
      ? node.initializer
      : undefined;
export function read(unit: Pick<Unit, "files">): {
  parts: PartDoc[];
  functions: FunctionDoc[];
  types: string[];
} {
  const parts: PartDoc[] = [];
  const functions: FunctionDoc[] = [];
  const types: string[] = [];
  for (const file of unit.files) {
    const source = program.getSourceFile(file);
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!source || !symbol) continue;
    for (const raw of checker.getExportsOfModule(symbol)) {
      const one = raw.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(raw) : raw;
      const node = one.declarations?.[0];
      if (!node || dirname(node.getSourceFile().fileName) !== dirname(file)) continue;
      const tags = one.getJsDocTags(checker).filter((tag) => tag.name === "example");
      const shared = { name: one.name, what: textOf(one) };
      const isPart = /^[A-Z]/.test(one.name);
      if (ts.isClassDeclaration(node) && isPart) {
        const props = checker.getExportsOfModule(symbol).find((p) => p.name === `${one.name}Props`);
        const type = props && checker.getDeclaredTypeOfSymbol(props);
        parts.push({
          ...shared,
          short: tags.map((tag) => ts.displayPartsToString(tag.text)),
          props: (type?.getProperties() ?? []).filter(ours).map((p) => ({
            name: p.name,
            type: typeOf(p, node),
            isRequired: !(p.flags & ts.SymbolFlags.Optional),
            what: textOf(p),
          })),
        });
      } else if (isPart && partIn(node))
        parts.push({
          ...shared,
          short: tags.map((tag) => ts.displayPartsToString(tag.text)),
          ...propsOf(partIn(node) as ts.ArrowFunction),
        });
      else if (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) {
        const type = checker.getTypeOfSymbolAtLocation(one, node);
        functions.push({
          ...shared,
          short: tags.map((tag) => ts.displayPartsToString(tag.text)),
          signature: clean(checker.typeToString(type, node, FORMAT)),
        });
      } else types.push(one.name);
    }
  }
  return { parts, functions, types };
}

/** Every type that the units give away, by name. */
const given = new Map<string, { unit: string; text: string }>();
for (const unit of allUnits)
  for (const file of unit.files) {
    const source = program.getSourceFile(file);
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!symbol) continue;
    for (const raw of checker.getExportsOfModule(symbol)) {
      const one = raw.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(raw) : raw;
      const node = one.declarations?.[0];
      if (!node || !(ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node))) continue;
      const isOwn = dirname(node.getSourceFile().fileName) === dirname(file);
      if (given.has(one.name) && !isOwn) continue;
      given.set(one.name, { unit: unit.name, text: clean(node.getText()) });
    }
  }
/** Props stand in their own list, and these say nothing about what to write. */
const KNOWN = /Props$|^(Piece|Pieces|FieldPiece|FieldShared|PartLooks|Theme)$/;
const wordsIn = (text: string) => text.match(/\b[A-Z]\w+\b/g) ?? [];
/** The shapes that one needs to fill these props and call these functions, and those inside them. */
export function shapesOf(name: string, { parts, functions, types }: ReturnType<typeof read>) {
  const out = new Map<string, ShapeDoc>();
  const left = [
    ...types,
    ...parts.flatMap((part) => part.props.flatMap((prop) => wordsIn(prop.type))),
    ...functions.flatMap((one) => wordsIn(one.signature)),
  ];
  for (let one = left.shift(); one !== undefined; one = left.shift()) {
    const found = given.get(one);
    if (!found || out.has(one) || KNOWN.test(one)) continue;
    out.set(one, {
      name: one,
      ...(found.unit === name ? {} : { from: found.unit }),
      text: found.text,
    });
    left.push(...wordsIn(found.text));
  }
  return [...out.values()];
}
