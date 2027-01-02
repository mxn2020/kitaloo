import { type ComponentType, lazy } from "react";

const found = import.meta.glob<{ default: ComponentType }>("../src/*/*/*.example.tsx");
/** The live example of each part, fetched when it is shown. */
export const examples: Readonly<Record<string, ComponentType>> = Object.fromEntries(
  Object.entries(found).map(([path, load]) => [path.split("/").at(-2) ?? path, lazy(load)]),
);
