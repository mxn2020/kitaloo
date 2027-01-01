import { lazy, type ReactNode, Suspense, useEffect } from "react";
import { AppFrame } from "kitaloo/app-frame";
import { Button } from "kitaloo/button";
import { EmptyState } from "kitaloo/empty-state";
import { IconBook, IconGrid, IconHome, IconPaint, IconPart } from "kitaloo/icon";
import { IconButton } from "kitaloo/icon-button";
import { Kit } from "kitaloo/kit";
import { type MenuItem, Menu } from "kitaloo/menu";
import { PageCatcher } from "kitaloo/page-catcher";
import { Skeleton } from "kitaloo/skeleton";
import { Toaster } from "kitaloo/toast";
import { de } from "kitaloo/words/de";
import { nl } from "kitaloo/words/nl";
import { IconGlobe, IconHalf, Mark } from "./marks";
import { Home } from "./pages/Home";
import { go, type Language, setEditing, setLanguage, setMode, useSite } from "./store";
import { useSay } from "./words";

const Parts = lazy(() => import("./pages/Parts"));
const Part = lazy(() => import("./pages/Part"));
const Looks = lazy(() => import("./pages/Looks"));
const LookScreen = lazy(() => import("./pages/LookScreen"));
const Guide = lazy(() => import("./pages/Guide"));
const ThemeEditor = lazy(() =>
  import("./editor/ThemeEditor").then((one) => ({ default: one.ThemeEditor })),
);
const WORDS = { en: {}, de, nl } as const;
const LANGUAGES: Readonly<Record<Language, string>> = {
  en: "English",
  de: "Deutsch",
  nl: "Nederlands",
};

function Page({ path }: { path: string }) {
  const say = useSay();
  const [, first = "", second = ""] = path.split("/");
  if (!first) return <Home />;
  if (first === "parts") return second ? <Part key={second} name={second} /> : <Parts />;
  if (first === "looks" && !second) return <Looks />;
  if (first === "guide") return <Guide />;
  return (
    <EmptyState
      title={say("gone.title")}
      action={
        <Button kind="main" href="/parts">
          {say("gone.do")}
        </Button>
      }
    >
      {say("gone.text")}
    </EmptyState>
  );
}
function Tools() {
  const say = useSay();
  const { mode, language } = useSite();
  const modes: MenuItem[] = (["light", "dark", "system"] as const).map((one) => ({
    label: say(`tool.${one}`),
    isOn: one === mode,
    onChoose: () => setMode(one),
  }));
  const languages: MenuItem[] = (Object.keys(LANGUAGES) as Language[]).map((one) => ({
    label: LANGUAGES[one],
    isOn: one === language,
    onChoose: () => setLanguage(one),
  }));
  return (
    <>
      <Menu
        align="end"
        items={languages}
        trigger={
          <IconButton label={say("tool.language")}>
            <IconGlobe />
          </IconButton>
        }
      />
      <Menu
        align="end"
        items={modes}
        trigger={
          <IconButton label={say("tool.mode")}>
            <IconHalf />
          </IconButton>
        }
      />
      <IconButton label={say("tool.look")} kind="plain" onClick={() => setEditing(true)}>
        <IconPaint />
      </IconButton>
    </>
  );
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
      // Examples lead nowhere.
      if (href.startsWith("#")) return event.preventDefault();
      if (!/^\/($|parts$|parts\/[\w-]+$|looks|guide)/.test(href)) return;
      event.preventDefault();
      go(href);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
}
export function App() {
  const say = useSay();
  const { path, theme, mode, language, isEditing } = useSite();
  useLinks();
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.style.colorScheme = mode === "system" ? "light dark" : mode;
  }, [language, mode]);
  const shared = { mode, language, words: WORDS[language] };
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
  if (/^\/looks\/./.test(path))
    return (
      <Kit {...shared} theme={theme}>
        {inside(<LookScreen key={path} name={path.split("/")[2] ?? ""} />)}
        <Toaster />
      </Kit>
    );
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
          places={[
            { id: "home", label: say("nav.home"), href: "/", icon: <IconHome /> },
            { id: "parts", label: say("nav.parts"), href: "/parts", icon: <IconPart /> },
            { id: "looks", label: say("nav.looks"), href: "/looks", icon: <IconGrid /> },
            { id: "guide", label: say("nav.guide"), href: "/guide", icon: <IconBook /> },
          ]}
        >
          {inside(<Page path={path} />)}
        </AppFrame>
      </div>
      {isEditing && (
        <Suspense>
          <ThemeEditor />
        </Suspense>
      )}
      <Toaster />
    </Kit>
  );
}
