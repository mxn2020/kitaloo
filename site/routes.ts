import { looks, type LookName } from "../src/theme/looks/index";

/** Every address of the site, for the page itself, for the server and for the sitemap. Words here are the English ones. */
export const SITE = "https://kitaloo.avs-media.com";
export const REPO = "https://github.com/mxn2020/kitaloo";
export interface Route {
  path: string;
  title: string;
  what: string;
}
const NAME = "Kitaloo";
export const PAGES: readonly Route[] = [
  {
    path: "/",
    title: "Kitaloo: one kit, any look",
    what: "React parts, sets and whole screens with one theme engine. Change a few values and everything follows. Open source, MIT.",
  },
  {
    path: "/parts",
    title: "All parts",
    what: "Every part, set, section and screen of Kitaloo, live and with its weight.",
  },
  {
    path: "/looks",
    title: "One screen, eight looks",
    what: "The same React screen in eight very different looks, made from values alone.",
  },
  {
    path: "/example",
    title: "A whole small app",
    what: "Start page, sign-in, a list with filters, settings, empty and broken: one complete app made only from Kitaloo, with its source.",
  },
  {
    path: "/guide",
    title: "Guide",
    what: "From nothing to a page in your own look: installing, themes, CSS layers, forms, languages.",
  },
  {
    path: "/assistant",
    title: "Connect your assistant",
    what: "An MCP server that lets an AI search the parts of Kitaloo, read their props and make a theme. Free and without an account.",
  },
  {
    path: "/help",
    title: "Questions and answers",
    what: "Licence, React versions, Tailwind, server rendering, updates and contact.",
  },
  {
    path: "/changes",
    title: "Changes",
    what: "What is new in each version of Kitaloo, and what to do when you update.",
  },
  {
    path: "/privacy",
    title: "Privacy",
    what: "What this website keeps and what it does not.",
  },
  {
    path: "/legal",
    title: "Company details and terms",
    what: "Who is behind this website, and under which terms you use the kit.",
  },
];
interface Named {
  name: string;
  title: string;
  /** Left out in the browser, where only the title is needed. */
  what?: string;
}
/** "data-table" is called DataTable. */
export const pascal = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, __, one: string) => one.toUpperCase());
/** The first sentence, short enough for a search result. */
const short = (text: string) => {
  const first = /^.*?[.](?=\s|$)/.exec(text)?.[0] ?? text;
  return first.length > 180 ? `${first.slice(0, 177).trimEnd()}…` : first;
};
/** What stands at an address, or nothing. The address comes without a slash at its end. */
export function routeOf(path: string, parts: readonly Named[]): Route | undefined {
  const page = PAGES.find((one) => one.path === path);
  if (page) return path === "/" ? page : { ...page, title: `${page.title} · ${NAME}` };
  const [, first, second, more] = path.split("/");
  if (!second || more !== undefined) return undefined;
  if (first === "looks") {
    if (!Object.hasOwn(looks, second)) return undefined;
    const { name } = looks[second as LookName];
    return {
      path,
      title: `${name}, a look · ${NAME}`,
      what: `A whole workshop screen in the look ${name}, made with Kitaloo.`,
    };
  }
  const part = first === "parts" ? parts.find((one) => one.name === second) : undefined;
  return part && { path, title: `${part.title} for React · ${NAME}`, what: short(part.what ?? "") };
}
