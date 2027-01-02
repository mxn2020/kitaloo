/** What a server would hold: eight tools, and three ways a request can end. */
export type Kind = "wood" | "metal" | "garden";
export interface Tool {
  id: string;
  kind: Kind;
  isFree: boolean;
  /** Its outline on the board, 100 by 100. */
  shape: string;
}
export const TOOLS: readonly Tool[] = [
  {
    id: "hammer",
    kind: "wood",
    isFree: true,
    shape: "M20 16h40c9 0 16 5 20 13v7H60v5H42v-5H20zM44 45h14l3 47H41z",
  },
  {
    id: "drill",
    kind: "metal",
    isFree: true,
    shape:
      "M10 28h46a8 8 0 0 1 8 8v14a7 7 0 0 1-7 7H46l5 24h11v11H27V81l2-24H18a8 8 0 0 1-8-8zM67 37h11v10H67zM81 40.500h15v3H81z",
  },
  {
    id: "saw",
    kind: "wood",
    isFree: false,
    shape:
      "M5 40l59-6v30l-5-5-5 6-5-6-5 6-5-6-5 6-5-6-5 6-5-6-5 6-5-6-4 4zM67 32h20a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9H74l-7-7zM75 42v15h11V42z",
  },
  {
    id: "wrench",
    kind: "metal",
    isFree: true,
    shape:
      "M70 9a23 23 0 0 0-25 31L12 73a11 11 0 0 0 15 15l33-33a23 23 0 0 0 31-25L77 44l-14-3-4-14z",
  },
  {
    id: "spade",
    kind: "garden",
    isFree: true,
    shape: "M38 6h24v9h-8v36h16v20c0 13-10 21-20 24-10-3-20-11-20-24V51h16V15h-8z",
  },
  {
    id: "ladder",
    kind: "wood",
    isFree: false,
    shape: "M26 5h9v14h30V5h9v90h-9V80H35v15h-9zM35 27v12h30V27zM35 47v12h30V47zM35 67v6h30v-6z",
  },
  {
    id: "level",
    kind: "wood",
    isFree: true,
    shape: "M5 39h90v22H5zM38 44v12h24V44zM14 46v8h12v-8zM74 46v8h12v-8z",
  },
  {
    id: "barrow",
    kind: "garden",
    isFree: true,
    shape:
      "M4 22h13l8 10h66L77 62H38l-5 17h-8l6-20-17-29H4zM67 65a13 13 0 1 1 0 26 13 13 0 0 1 0-26zM67 73a5 5 0 1 0 0 10 5 5 0 0 0 0-10z",
  },
];
export type Ending = "usual" | "empty" | "broken";
let ending: Ending = "usual";
/** Only an example needs this: the settings choose how the next request ends. */
export const setEnding = (next: Ending) => void (ending = next);
export const endingNow = () => ending;
/** As a request to a server: it takes a moment, and it may fail. */
export async function fetchTools(): Promise<readonly Tool[]> {
  await new Promise((done) => setTimeout(done, 500));
  if (ending === "broken") throw new Error("503");
  return ending === "empty" ? [] : TOOLS;
}
