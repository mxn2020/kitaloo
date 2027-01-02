/** Opens the bench (bench/main.tsx) in a browser that is on this computer. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright-core";
import { createServer, type ViteDevServer } from "vite";
import type { Shown } from "../../bench/drawn";
import { root } from "../source";

export const PORT = 5369;
const PLACES = ["/usr/bin/google-chrome", "/usr/bin/chromium"];
export const PHONE = { width: 390, height: 844 };
export const DESK = { width: 1440, height: 900 };
export interface Bench {
  browser: Browser;
  server: ViteDevServer;
  /** A page that shows one part after the other. `faults` holds what the browser complained about. */
  open: (size: { width: number; height: number }) => Promise<BenchPage>;
  end: () => Promise<void>;
}
export interface BenchPage {
  page: Page;
  faults: string[];
  show: (what: Shown) => Promise<void>;
}
export async function startBench(): Promise<Bench> {
  const server = await createServer({
    configFile: join(root, "vite.config.ts"),
    root,
    logLevel: "error",
    server: { port: PORT, strictPort: true, hmr: false, watch: null },
  });
  await server.listen();
  const executablePath = PLACES.find(existsSync);
  const browser = await chromium.launch(
    executablePath ? { executablePath } : { channel: "chrome" },
  );
  return {
    browser,
    server,
    open: async (viewport) => {
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      const page = await context.newPage();
      // tsx writes this helper into functions, also into those that run in the page.
      await page.addInitScript("globalThis.__name = (one) => one");
      const faults: string[] = [];
      page.on("pageerror", (error) => faults.push(error.message));
      page.on("console", (line) => {
        if (line.type() === "error") faults.push(line.text().slice(0, 300));
      });
      await page.goto(`http://localhost:${PORT}/bench/index.html`);
      await page.waitForFunction(() => "show" in window);
      return {
        page,
        faults,
        show: async (what) => {
          await page.evaluate((one) => window.show(one), what);
        },
      };
    },
    end: async () => {
      await browser.close();
      await server.close();
    },
  };
}
/** Several pages share one list of work. */
export async function share<T>(
  all: readonly T[],
  hands: number,
  work: (one: T, hand: number) => Promise<void>,
): Promise<void> {
  const left = [...all];
  await Promise.all(
    Array.from({ length: hands }, async (_, hand) => {
      for (let one = left.shift(); one !== undefined; one = left.shift()) await work(one, hand);
    }),
  );
}
