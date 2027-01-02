import made from "./made/names.json";
import { pascal } from "./routes";

export type LevelName = "parts" | "sets" | "sections" | "screens";
/** Short, because it comes with the first script. What a part does is in `what.ts`, its example in `examples.ts`. */
export interface PartName {
  name: string;
  title: string;
  level: LevelName;
  size: { js: number; css: number };
}
export const LEVELS: readonly LevelName[] = ["parts", "sets", "sections", "screens"];
export const partList: readonly PartName[] = (
  made as unknown as readonly (readonly [string, LevelName, number, number])[]
).map(([name, level, js, css]) => ({ name, title: pascal(name), level, size: { js, css } }));
export const countOf = (level: LevelName) => partList.filter((one) => one.level === level).length;
