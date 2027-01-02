/**
 * Access, measured in a real browser: names, roles, ids, contrast, keys, and letters of twice the size. It runs on
 * GitHub for every pull request. No screen reader takes part: that remains a thing for people. Run: npm run access
 */
import { lookWithAxe } from "./access/axe";
import { startBench } from "./access/bench";
import { useTheExample } from "./access/example";
import { goByKeys } from "./access/keys";
import { lookForRoom } from "./access/room";
import { takeOverFromServer } from "./access/server";

const wanted = process.argv.slice(2);
const isWanted = (name: string) => !wanted.length || wanted.includes(name);
const bench = await startBench();
const faults: string[] = [];
try {
  if (isWanted("keys")) faults.push(...(await goByKeys(bench)));
  if (isWanted("server")) faults.push(...(await takeOverFromServer(bench)));
  if (isWanted("room")) faults.push(...(await lookForRoom(bench)));
  if (isWanted("axe")) faults.push(...(await lookWithAxe(bench)));
  if (isWanted("example")) faults.push(...(await useTheExample(bench)));
} finally {
  await bench.end();
}
for (const one of faults) console.error(one);
if (faults.length) process.exitCode = 1;
