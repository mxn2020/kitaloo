import made from "./made/parts.json";
import type { PartName } from "./parts";

export interface PartInfo extends PartName {
  what: string;
}
/** All parts with what they do: for the pages and the search that show it. */
export const partInfos = made as readonly PartInfo[];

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
  shapes?: readonly { name: string; from?: string; text: string }[];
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
