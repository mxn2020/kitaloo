/**
 * Follows the README as somebody would who has never seen the kit: an empty folder, the steps word by word, then the
 * page is opened on a phone and on a computer, light and dark. Only the address of the package is another one, because
 * the version of this change is not published yet. It runs on GitHub. Run after: npm run pack:lib
 */
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { root } from "./source";
import { type Steps, stepsOf } from "./steps";

const PORT = 5368;
const AT = `http://localhost:${PORT}`;
const TO = join(root, ".pictures");
const faults: string[] = [];
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  version: string;
};
const pack = join(root, `dist/kitaloo-${version}.tgz`);
if (!existsSync(pack)) throw new Error(`${pack} is missing: npm run pack:lib`);
const readme = readFileSync(join(root, "README.md"), "utf8");
const quiet = { ...process.env, CI: "1", NEXT_TELEMETRY_DISABLED: "1" };

/** Does what stands there, line by line, and gives back the folder of the app. */
function follow({ run, files }: Steps): string {
  let at = mkdtempSync(join(tmpdir(), "start-"));
  for (const line of run.trim().split("\n")) {
    console.log(`$ ${line}`);
    const folder = /^cd (\S+)$/.exec(line)?.[1];
    if (folder) at = join(at, folder);
    else
      execFileSync("bash", ["-c", line.replace(/https:\S+\.tgz/, pack)], {
        cwd: at,
        env: quiet,
        stdio: ["ignore", "inherit", "inherit"],
      });
  }
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(at, path)), { recursive: true });
    writeFileSync(join(at, path), code);
  }
  return at;
}
const npm = (at: string, ...words: string[]) =>
  execFileSync("npm", words, { cwd: at, env: quiet, stdio: "inherit" });

/** What somebody would be annoyed by at the first sight. */
const annoyances = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (wide > 1) out.push(`${wide} px too wide`);
    const kit = document.querySelector('[data-k="kit"]');
    const box = kit?.getBoundingClientRect();
    if (
      !box ||
      box.left !== 0 ||
      box.top !== 0 ||
      box.width !== document.documentElement.clientWidth
    )
      out.push("a white rim around the page");
    if (box && box.height < innerHeight) out.push("the page ends before the window does");
    const button = document.querySelector('[data-k="button"][data-kind="main"]');
    const accent = kit && getComputedStyle(kit).getPropertyValue("--k-accent");
    if (!button || parseFloat(getComputedStyle(button).paddingLeft) < 8)
      out.push("the button has no style");
    if (!accent) out.push("no look");
    return out;
  });
async function open(name: string): Promise<void> {
  const executablePath = ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
  const browser = await chromium.launch(
    executablePath ? { executablePath } : { channel: "chrome" },
  );
  for (const width of [390, 1440])
    for (const colorScheme of ["light", "dark"] as const) {
      const what = `${name}, ${width}, ${colorScheme}`;
      const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme });
      const page = await context.newPage();
      await page.addInitScript("globalThis.__name = (one) => one");
      page.on("pageerror", (error) => faults.push(`${what}: ${error.message.slice(0, 300)}`));
      page.on("console", (line) => {
        if (line.type() === "error") faults.push(`${what}: ${line.text().slice(0, 300)}`);
      });
      await page.goto(AT);
      await page.getByRole("heading", { level: 1, name: "Boats" }).waitFor({ timeout: 15_000 });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      faults.push(...(await annoyances(page)).map((one) => `${what}: ${one}`));
      await page.screenshot({ path: join(TO, `start-${name}-${width}-${colorScheme}.png`) });
      if (name === "vite") {
        await page.getByRole("button", { name: "New boat" }).click();
        await page.getByText("Berth 4 is free").waitFor({ timeout: 5_000 });
      }
      await context.close();
    }
  await browser.close();
}
/** Serves the finished page, opens it and stops the server again. */
async function look(name: string, at: string, words: readonly string[]): Promise<void> {
  const server: ChildProcess = spawn("npx", words, { cwd: at, env: quiet, detached: true });
  try {
    for (let n = 0; ; n++) {
      const isUp = await fetch(AT).then(
        (one) => one.ok,
        () => false,
      );
      if (isUp) break;
      if (n > 60) throw new Error(`${name}: nobody answers`);
      await new Promise((done) => setTimeout(done, 500));
    }
    await open(name);
  } catch (error) {
    faults.push(`${name}: ${String(error).slice(0, 400)}`);
  } finally {
    if (server.pid) process.kill(-server.pid);
  }
}
mkdirSync(TO, { recursive: true });
const began = Date.now();
const vite = follow(stepsOf(readme, "vite"));
npm(vite, "run", "build");
await look("vite", vite, ["vite", "preview", "--port", String(PORT), "--strictPort"]);

// The same page drawn by a server of one's own, with the one line that the README asks for.
writeFileSync(
  join(vite, "src/drawn.tsx"),
  'import { renderToString } from "react-dom/server";\nimport App from "./App";\nconsole.log(renderToString(<App />));\n',
);
writeFileSync(
  join(vite, "vite.config.ts"),
  'import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\nexport default defineConfig({ plugins: [react()], ssr: { noExternal: ["kitaloo"] } });\n',
);
execFileSync("npx", ["vite", "build", "--ssr", "src/drawn.tsx", "--outDir", "drawn"], {
  cwd: vite,
  env: quiet,
  stdio: "inherit",
});
const html = execFileSync("node", ["drawn/drawn.js"], { cwd: vite, encoding: "utf8" });
if (!html.includes('data-k="page-title"') || !html.includes("Seeadler"))
  faults.push("vite on a server: the page is not in what it writes");

const next = follow(stepsOf(readme, "next"));
npm(next, "run", "build");
await look("next", next, ["next", "start", "-p", String(PORT)]);

for (const one of [...new Set(faults)]) console.error(one);
console.log(
  `start: followed twice in ${Math.round((Date.now() - began) / 1000)} s, ${faults.length} faults`,
);
if (faults.length) process.exitCode = 1;
