import { useSyncExternalStore } from "react";
import { Button } from "kitaloo/button";
import { type LookName, looks } from "kitaloo/looks";
import { Sheet } from "kitaloo/sheet";
import { coloursOf, contrast, pairsOf } from "kitaloo/theme";
import { setEditing, setLook, setTheme, useSite } from "../store";
import { useSay } from "../words";
import { Knobs } from "./Knobs";
import { LookRow } from "./LookRow";
import { surprise } from "./surprise";
import { TakeAway } from "./TakeAway";
import "./editor.css";

const useMedia = (query: string) =>
  useSyncExternalStore(
    (tell) => {
      const list = matchMedia(query);
      list.addEventListener("change", tell);
      return () => list.removeEventListener("change", tell);
    },
    () => matchMedia(query).matches,
  );

/** Beside the page on a desk, below it on a phone; the page stays in sight and usable, so every move is seen on it. */
export function ThemeEditor() {
  const say = useSay();
  const { theme, base, mode, language, isEditing } = useSite();
  const isNarrow = useMedia("(max-width: 48rem)");
  const wantsDark = useMedia("(prefers-color-scheme: dark)");
  const isDark = mode === "system" ? wantsDark : mode === "dark";
  const own = looks[base];
  const pairs = pairsOf(coloursOf(theme, isDark)).filter(([, , , least]) => least >= 4.5);
  const weakest = Math.min(...pairs.map(([, colour, ground]) => contrast(colour, ground)));
  const ratio = weakest.toLocaleString(language, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });
  return (
    <Sheet
      isBeside
      side={isNarrow ? "bottom" : "end"}
      title={say("edit.title")}
      isOpen={isEditing}
      onOpenChange={setEditing}
      pieces={{ popup: "editor" }}
    >
      <div className="editor-body">
        <LookRow
          label={say("edit.from")}
          value={theme === own ? base : null}
          onChange={(name: LookName) => setLook(name)}
        />
        <div className="row">
          <Button size="small" onClick={() => setTheme(surprise())}>
            {say("edit.mix")}
          </Button>
          {theme !== own && (
            <Button size="small" kind="quiet" onClick={() => setLook(base)}>
              {say("edit.back", { name: own.name })}
            </Button>
          )}
        </div>
        <Knobs theme={theme} isDark={isDark} />
        <p className="editor-read">{say("edit.read", { ratio })}</p>
        <TakeAway theme={theme} />
      </div>
    </Sheet>
  );
}
