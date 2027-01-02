import { lazy, type ReactNode, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { AppFrame } from "kitaloo/app-frame";
import { Banner } from "kitaloo/banner";
import { Button } from "kitaloo/button";
import { IconBook, IconGrid, IconHome, IconPart } from "kitaloo/icon";
import { Kit } from "kitaloo/kit";
import { looks } from "kitaloo/looks";
import { PageCatcher } from "kitaloo/page-catcher";
import { Skeleton } from "kitaloo/skeleton";
import { Toaster } from "kitaloo/toast";
import { applyDisplay } from "../src/sets/display-settings/useDisplay";
import { useFinder } from "./finder/open";
import { Foot } from "./Foot";
import { fresh } from "./fresh";
import { Mark } from "./marks";
import { Home } from "./pages/Home";
import { partList } from "./parts";
import { routeOf } from "./routes";
import { go, useSite } from "./store";
import { Tools } from "./Tools";
import { useKitWords, useSay } from "./words";

const Parts = lazy(() => import("./pages/Parts"));
const Part = lazy(() => import("./pages/Part"));
const Looks = lazy(() => import("./pages/Looks"));
const LookScreen = lazy(() => import("./pages/LookScreen"));
const Example = lazy(() => import("./pages/Example"));
const Guide = lazy(() => import("./pages/Guide"));
const Assistant = lazy(() => import("./pages/Assistant"));
const Help = lazy(() => import("./pages/Help"));
const Changes = lazy(() => import("./pages/Changes"));
const Legal = lazy(() => import("./pages/Law").then((one) => ({ default: one.Legal })));
const Privacy = lazy(() => import("./pages/Law").then((one) => ({ default: one.Privacy })));
const Lost = lazy(() => import("./pages/Lost").then((one) => ({ default: one.Lost })));
const Finder = lazy(() => import("./finder/Finder"));
const ThemeEditor = lazy(() =>
  import("./editor/ThemeEditor").then((one) => ({ default: one.ThemeEditor })),
);
const PLACES: Readonly<Record<string, ReactNode>> = {
  "/": <Home />,
  "/parts": <Parts />,
  "/looks": <Looks />,
  "/guide": <Guide />,
  "/assistant": <Assistant />,
  "/help": <Help />,
  "/changes": <Changes />,
  "/legal": <Legal />,
  "/privacy": <Privacy />,
};
function Page({ path }: { path: string }) {
  const place = PLACES[path];
  if (place) return place;
  const [, first, second = ""] = path.split("/");
  if (first === "parts" && partList.some((one) => one.name === second))
    return <Part key={second} name={second} />;
  return <Lost path={path} />;
}
/** Every link of the site's own pages goes through here, so that no page is loaded anew. */
function useLinks() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      const href = link?.getAttribute("href") ?? "";
      if (!link || link.target || link.hasAttribute("download")) return;
      // Examples lead nowhere; a place on this page may be gone to.
      if (href.startsWith("#")) {
        if (!document.getElementById(href.slice(1))) event.preventDefault();
        return;
      }
      if (!/^\/(?!\/)/.test(href) || /\.\w+$/.test(href)) return;
      event.preventDefault();
      go(href);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
}
/** The search is fetched when somebody wants it for the first time. */
function FinderWhenAsked() {
  const { isOpen } = useFinder();
  const [isAsked, setIsAsked] = useState(false);
  useEffect(() => {
    if (isOpen) setIsAsked(true);
  }, [isOpen]);
  return (
    isAsked && (
      <Suspense>
        <Finder />
      </Suspense>
    )
  );
}
function OldVersion() {
  const say = useSay();
  const isOld = useSyncExternalStore(fresh.watch, fresh.isOld);
  return (
    isOld && (
      <Banner
        kind="warn"
        title={say("fresh.title")}
        actions={
          <Button size="small" onClick={fresh.load}>
            {say("fresh.do")}
          </Button>
        }
      >
        {say("fresh.text")}
      </Banner>
    )
  );
}
export function App() {
  const say = useSay();
  const { path, theme, mode, letters, isStill, language, isEditing } = useSite();
  useLinks();
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.style.colorScheme = mode === "system" ? "light dark" : mode;
    // The example app has settings of its own; after it the ones of this site count again.
    applyDisplay({ mode, letters, isStill });
  }, [language, mode, letters, isStill, path]);
  useEffect(() => {
    document.title = routeOf(path, partList)?.title ?? `${say("lost.title")} · Kitaloo`;
  }, [path, say]);
  const shared = { mode, language, words: useKitWords() };
  const waits = (
    <div className="stack">
      <Skeleton lines={3} />
    </div>
  );
  const inside = (node: ReactNode) => (
    <PageCatcher page={path} homeHref="/">
      <Suspense fallback={waits}>{node}</Suspense>
    </PageCatcher>
  );
  const look = /^\/looks\/(\w+)$/.exec(path)?.[1];
  if (look && Object.hasOwn(looks, look))
    return (
      <Kit {...shared} theme={theme}>
        {inside(<LookScreen key={path} name={look} />)}
        <Toaster />
      </Kit>
    );
  if (path === "/example") return inside(<Example />);
  return (
    <Kit {...shared} theme={theme}>
      <div className={isEditing ? "site is-editing" : "site"}>
        <AppFrame
          brand={
            <>
              <Mark /> Kitaloo
            </>
          }
          here={path.split("/")[1] || "home"}
          onGo={go}
          tools={<Tools />}
          foot={<Foot />}
          places={[
            { id: "home", label: say("nav.home"), href: "/", icon: <IconHome /> },
            { id: "parts", label: say("nav.parts"), href: "/parts", icon: <IconPart /> },
            { id: "looks", label: say("nav.looks"), href: "/looks", icon: <IconGrid /> },
            { id: "guide", label: say("nav.guide"), href: "/guide", icon: <IconBook /> },
          ]}
        >
          <OldVersion />
          {inside(<Page path={path} />)}
        </AppFrame>
      </div>
      {isEditing && (
        <Suspense>
          <ThemeEditor />
        </Suspense>
      )}
      <FinderWhenAsked />
      <Toaster />
    </Kit>
  );
}
