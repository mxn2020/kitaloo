import { lazy, Suspense } from "react";
import { Dialog } from "kitaloo/dialog";
import { IconGlobe, IconHalf, IconPaint, IconSearch } from "kitaloo/icon";
import { IconButton } from "kitaloo/icon-button";
import { type MenuItem, Menu } from "kitaloo/menu";
import { Skeleton } from "kitaloo/skeleton";
import { toast } from "kitaloo/toast";
import { setFinding } from "./finder/open";
import { type Language, setDisplay, setEditing, setLanguage, useSite } from "./store";
import { loadWords, useSay } from "./words";

// A slider and switches: the head of every page need not wait for them.
const DisplaySettings = lazy(() =>
  import("kitaloo/display-settings").then((one) => ({ default: one.DisplaySettings })),
);
const LANGUAGES: Readonly<Record<Language, string>> = {
  en: "English",
  de: "Deutsch",
  nl: "Nederlands",
};
/** At the end of the bar, on every page. */
export function Tools() {
  const say = useSay();
  const { mode, letters, isStill, language } = useSite();
  const languages: MenuItem[] = (Object.keys(LANGUAGES) as Language[]).map((one) => ({
    label: LANGUAGES[one],
    isOn: one === language,
    onChoose: () =>
      void loadWords(one)
        .then(() => setLanguage(one))
        .catch(() => toast(say("tool.language.failed"), { kind: "bad" })),
  }));
  return (
    <>
      <IconButton
        label={say("tool.search")}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => setFinding(true)}
      >
        <IconSearch />
      </IconButton>
      <Menu
        align="end"
        items={languages}
        trigger={
          <IconButton label={say("tool.language")}>
            <IconGlobe />
          </IconButton>
        }
      />
      <Dialog
        size="small"
        title={say("tool.display")}
        trigger={
          <IconButton label={say("tool.display")}>
            <IconHalf />
          </IconButton>
        }
      >
        <Suspense fallback={<Skeleton lines={5} />}>
          <DisplaySettings value={{ mode, letters, isStill }} onChange={setDisplay} />
        </Suspense>
      </Dialog>
      <IconButton label={say("tool.look")} kind="plain" onClick={() => setEditing(true)}>
        <IconPaint />
      </IconButton>
    </>
  );
}
