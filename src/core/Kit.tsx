import { DirectionProvider } from "@base-ui/react/direction-provider";
import { type CSSProperties, type MouseEvent, type ReactNode, useMemo, useState } from "react";
import { makeVars } from "../theme/make";
import type { Mode, PartLooks, Theme } from "../theme/types";
import { join } from "./Bit";
import { KitContext, useKit } from "./context";
import { readLanguage } from "./say";

export interface KitProps {
  /** The look. Left out, the values of the page (a theme as CSS file) or the built-in ones count. */
  theme?: Theme;
  /** light, dark or as the device says. Default: as the Kit around it. */
  mode?: Mode;
  /** Words of a language, for instance `de` from `kitaloo/words/de`, or your own for single keys. */
  words?: Readonly<Record<string, string>>;
  /** For dates, numbers and hyphens: "de", "nl-BE" … */
  language?: string;
  /** Right to left. */
  direction?: "ltr" | "rtl";
  /** Changes only the drawings of some parts. */
  looks?: PartLooks;
  /**
   * For routers: gets the address of every link inside that leads to a page of your own site, also of links that the
   * parts write themselves. New tabs, downloads and other sites stay the browser's business.
   */
  onGo?: (href: string) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
function goInside(event: MouseEvent<HTMLElement>, onGo: (href: string) => void): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  const href = link?.getAttribute("href");
  if (!link || !href || link.hasAttribute("download") || /^(?!_self$)./.test(link.target)) return;
  // "#prices" is a place on this page; "#/prices" is a page of a router that lives behind the sign.
  if (/^#(?!\/)/.test(href) || link.origin !== location.origin) return;
  event.preventDefault();
  onGo(href);
}
/**
 * Gives a look, words and a language to everything inside. Kits may lie in each other: a dark corner on a light page, or
 * eight looks side by side. Parts also work without any Kit.
 *
 * @example
 * <Kit theme={myTheme} words={de} language="de" onGo={navigate}><App /></Kit>
 */
export function Kit({
  theme,
  mode,
  words,
  language: given,
  direction,
  looks,
  onGo,
  className,
  style,
  children,
}: KitProps) {
  const around = useKit();
  // "de_AT" from a server setting would stop every number and date with a fault.
  const language = given === undefined ? undefined : readLanguage(given);
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const vars = useMemo(() => {
    if (!theme) return undefined;
    // What the look around adds for itself ends here: one look inside another is only itself.
    const ended = Object.keys(around.vars ?? {}).map((name) => [name, "initial"]);
    return { ...Object.fromEntries(ended), ...makeVars(theme) } as Record<string, string>;
  }, [theme, around.vars]);
  const value = useMemo(
    () => ({
      vars: theme ? { ...around.vars, ...theme.vars } : around.vars,
      looks: { ...(theme ? theme.looks : around.looks), ...looks },
      words: words ? { ...around.words, ...words } : around.words,
      language: language ?? around.language,
      portal,
    }),
    [theme, looks, words, language, portal, around],
  );
  const kit = (
    <div
      data-k="kit"
      data-mode={mode}
      lang={language}
      dir={direction}
      onClick={onGo && ((event) => goInside(event, onGo))}
      className={join(className)}
      style={{ ...vars, ...style } as CSSProperties}
    >
      <KitContext value={value}>{children}</KitContext>
      <div data-k="kit-portal" ref={setPortal} />
    </div>
  );
  // Arrows and marks of parts that work out places need to know it too.
  return direction ? <DirectionProvider direction={direction}>{kit}</DirectionProvider> : kit;
}
