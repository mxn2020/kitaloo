import { type ComponentType, lazy } from "react";
import made from "./made/parts.json";

export type LevelName = "parts" | "sets" | "sections" | "screens";
export interface PartInfo {
  name: string;
  title: string;
  level: LevelName;
  what: string;
  size: { js: number; css: number };
}
export const LEVELS: readonly LevelName[] = ["parts", "sets", "sections", "screens"];
export const partList = made as readonly PartInfo[];
export const countOf = (level: LevelName) => partList.filter((one) => one.level === level).length;

type Module = { default: ComponentType };
const found = import.meta.glob<Module>("../src/*/*/*.example.tsx");
/** The live example of each part, fetched when it is shown. */
export const examples: Readonly<Record<string, ComponentType>> = Object.fromEntries(
  Object.entries(found).map(([path, load]) => [path.split("/").at(-2) ?? path, lazy(load)]),
);

export interface PropInfo {
  name: string;
  type: string;
  isRequired: boolean;
  default?: string;
  what: string;
}
export interface PartDetails extends PartInfo {
  import: string;
  parts: readonly {
    name: string;
    what: string;
    short: readonly string[];
    props: readonly PropInfo[];
    alsoTakes?: string;
  }[];
  functions: readonly { name: string; signature: string; what: string }[];
  pieces: readonly string[];
  names: readonly string[];
  variables: readonly { name: string; fallback: string }[];
  uses: readonly string[];
  example: string;
}
export async function fetchDetails(name: string, signal: AbortSignal): Promise<PartDetails> {
  const answer = await fetch(`/parts/${name}.json`, { signal });
  if (!answer.ok) throw new Error(`${answer.status}`);
  return (await answer.json()) as PartDetails;
}
