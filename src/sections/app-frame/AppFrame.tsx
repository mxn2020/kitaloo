import {
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import { parted } from "../../core/split";
import { IconMenu } from "../../parts/icon/icons";
import { Sheet } from "../../parts/sheet/Sheet";
import type { PartLooks } from "../../theme/types";
import { enSections } from "../../words/en/sections";
import { useWords } from "../../words/useWords";

/** One place of the app. */
export interface Place {
  id: string;
  label: string;
  href: string;
  icon?: ReactNode;
  /** Something waits there. */
  count?: number;
  /** Stands apart at the end: settings, help. */
  isLast?: boolean;
}
export interface AppFrameProps {
  /** Logo or name; it leads to the start. */
  brand: ReactNode;
  homeHref?: string;
  places: readonly Place[];
  /** The id of the place one is at. */
  here?: string;
  /** For routers: gets the address, and the browser does not load the page anew. */
  onGo?: (href: string) => void;
  /** At the end of the bar: search, account menu. */
  tools?: ReactNode;
  /** Under the places in a side bar: the workspace, a usage meter. */
  aside?: ReactNode;
  foot?: ReactNode;
  children: ReactNode;
  look?: PartLooks["frame"];
  className?: string;
  pieces?: Pieces<"root" | "bar" | "place" | "main" | "phone">;
}
const online = {
  on(tell: () => void) {
    window.addEventListener("online", tell);
    window.addEventListener("offline", tell);
    return () => {
      window.removeEventListener("online", tell);
      window.removeEventListener("offline", tell);
    };
  },
  now: () => navigator.onLine,
  server: () => true,
};
/** Is there a network? */
export const useOnline = (): boolean => useSyncExternalStore(online.on, online.now, online.server);

/** Tells the page how high the bar for thumbs is (0 where there is none), so that nothing hides behind it. */
function measure(bar: HTMLElement | null) {
  const frame = bar?.parentElement;
  if (!bar || !frame) return;
  const watch = new ResizeObserver(() =>
    frame.style.setProperty("--k-app-frame-below", `${bar.offsetHeight}px`),
  );
  watch.observe(bar);
  return () => watch.disconnect();
}

/**
 * What stays while pages change: a side bar, a narrow rail, a bar above or a centred page, as the theme wants it. On
 * phones the first four places lie in reach of the thumb and the rest in a sheet. Says when the network is gone.
 *
 * @example
 * <AppFrame brand="Harbour" places={places} here="bills" onGo={navigate} tools={<AccountMenu />}>
 *   <PageCatcher page={path}><Page /></PageCatcher>
 * </AppFrame>
 */
export function AppFrame(props: AppFrameProps) {
  const {
    brand,
    homeHref = "/",
    places,
    here,
    onGo,
    tools,
    aside,
    foot,
    children,
    className,
  } = props;
  const { pieces } = props;
  const say = useWords(enSections);
  const look = useLook("frame", props.look, "side");
  const id = useId();
  const isOnline = useOnline();
  const [isOpen, setIsOpen] = useState(false);
  const go = (event: MouseEvent, href: string) => {
    setIsOpen(false);
    // New tabs and windows stay the browser's business.
    if (!onGo || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onGo(href);
  };
  const link = (one: Place, isSmall = false): ReactElement => (
    <Bit
      as="a"
      key={one.id}
      k="place"
      href={one.href}
      aria-current={one.id === here ? "page" : undefined}
      data-last={one.isLast || undefined}
      piece={pieces?.place}
      onClick={(event) => go(event, one.href)}
      title={isSmall ? one.label : undefined}
    >
      {one.icon}
      <span data-k="place-label">{isSmall ? parted(one.label) : one.label}</span>
      {one.count ? <span data-k="place-count">{one.count}</span> : null}
    </Bit>
  );
  const isFew = places.length <= 5;
  const near = isFew ? places : places.slice(0, 4);
  const isElsewhere = !near.some((one) => one.id === here) && places.some((one) => one.id === here);
  return (
    <Bit k="app-frame" className={className} piece={pieces?.root}>
      <a
        data-k="frame-skip"
        href={`#${id}`}
        onClick={(event) => {
          event.preventDefault();
          document.getElementById(id)?.focus();
        }}
      >
        {say("frame.skip")}
      </a>
      <div data-k="frame" data-look={look}>
        <Bit as="header" k="frame-bar" piece={pieces?.bar}>
          <a data-k="frame-brand" href={homeHref} onClick={(event) => go(event, homeHref)}>
            {brand}
          </a>
          <nav data-k="frame-places" aria-label={say("frame.places")}>
            {places.map((one) => link(one, look === "rail"))}
          </nav>
          {aside && <div data-k="frame-aside">{aside}</div>}
          {tools && <div data-k="frame-tools">{tools}</div>}
        </Bit>
        <div data-k="frame-page">
          {!isOnline && (
            <p data-k="frame-offline" role="status">
              {say("frame.offline")}
            </p>
          )}
          <Bit as="main" k="frame-main" id={id} tabIndex={-1} piece={pieces?.main}>
            {children}
          </Bit>
          {foot && <footer data-k="frame-foot">{foot}</footer>}
        </div>
        <Bit
          as="nav"
          k="frame-phone"
          ref={measure}
          aria-label={say("frame.places")}
          piece={pieces?.phone}
        >
          {near.map((one) => link(one, true))}
          {!isFew && (
            <Sheet
              side="bottom"
              title={say("frame.more")}
              isOpen={isOpen}
              onOpenChange={setIsOpen}
              trigger={
                <button type="button" data-k="place" data-here={isElsewhere || undefined}>
                  <IconMenu />
                  <span data-k="place-label">{say("frame.more")}</span>
                </button>
              }
            >
              <nav data-k="frame-rest">{places.slice(4).map((one) => link(one))}</nav>
              {aside}
            </Sheet>
          )}
        </Bit>
      </div>
    </Bit>
  );
}
