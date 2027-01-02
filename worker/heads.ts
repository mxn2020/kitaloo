import parts from "../site/made/parts.json";
import { type Route, routeOf, SITE } from "../site/routes";

const SAFE: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};
const clean = (text: string) => text.replace(/[&<>"]/g, (sign) => SAFE[sign] ?? sign);
const LOST: Route = {
  path: "",
  title: "Nothing at this address · Kitaloo",
  what: "This address leads nowhere. All parts of Kitaloo are at /parts.",
};
export const routeAt = (path: string): Route | undefined => routeOf(path, parts);

/** The one page of the site with the title, the words and the address of what is asked for. */
export function withHead(html: string, route: Route | undefined): string {
  const { path, title, what } = route ?? LOST;
  const picture = `${SITE}/picture.png`;
  const head = [
    `<title>${clean(title)}</title>`,
    `<meta name="description" content="${clean(what)}" />`,
    ...(route
      ? [
          `<link rel="canonical" href="${SITE}${path}" />`,
          `<meta property="og:url" content="${SITE}${path}" />`,
        ]
      : ['<meta name="robots" content="noindex" />']),
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Kitaloo" />',
    `<meta property="og:title" content="${clean(title)}" />`,
    `<meta property="og:description" content="${clean(what)}" />`,
    `<meta property="og:image" content="${picture}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="The same form and buttons in four different looks" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join("\n    ");
  return html
    .replace(/<title>[^]*?<\/title>/, () => head)
    .replace(
      "<noscript>",
      () => `<noscript>\n      <h1>${clean(title)}</h1>\n      <p>${clean(what)}</p>`,
    );
}
