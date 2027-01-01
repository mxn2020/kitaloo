import { Dialog as Base } from "@base-ui/react/dialog";
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { useLatest, usePortal } from "../../core/context";
import { keep, recall } from "../../core/save";
import { useValue } from "../../core/useValue";
import { fits } from "../../parts/combobox/Combobox";
import { IconSearch } from "../../parts/icon/icons";
import { Kbd } from "../../parts/kbd/Kbd";
import { OPTION } from "../../parts/popup/popup";
import { enSets } from "../../words/en/sets";
import { useWords } from "../../words/useWords";
import { VEIL } from "../../parts/veil/veil";

export interface Command {
  id: string;
  label: string;
  /** More words it is found by. */
  hint?: string;
  icon?: ReactNode;
  /** The title it stands under. */
  group?: string;
  /** Keys that do the same: "mod+n". They work everywhere while the palette is mounted. */
  keys?: string;
  onChoose: () => void;
}
export interface CommandPaletteProps {
  commands: readonly Command[];
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Keys that open it. Default "mod+k"; null for none. */
  openKeys?: string | null;
  /** Remembers the last used on this device under this name and offers them first. */
  rememberAs?: string;
  /** Finds more elsewhere, for instance on the server, while somebody types. */
  onType?: (words: string) => void;
  placeholder?: string;
  pieces?: Pieces<"popup" | "input" | "item">;
}
const areWords = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((one) => typeof one === "string");

/** Do these pressed keys mean "mod+shift+p"? */
export function isPressed(event: globalThis.KeyboardEvent, keys: string): boolean {
  const wanted = keys.toLowerCase().split("+");
  const key = wanted.at(-1);
  const has = (name: string) => wanted.includes(name);
  return (
    event.key.toLowerCase() === (key === "esc" ? "escape" : key) &&
    (event.metaKey || event.ctrlKey) === (has("mod") || has("ctrl")) &&
    event.altKey === has("alt") &&
    (event.shiftKey === has("shift") || (key !== undefined && /^[^a-z0-9]$/.test(key)))
  );
}
/**
 * Everything the app can do, a few letters away. Opens with ⌘K or Ctrl K, finds by any words in any order, and learns
 * what this person uses.
 *
 * @example
 * <CommandPalette rememberAs="my-app" commands={[
 *   { id: "new", label: "New invoice", keys: "mod+i", icon: <IconPlus />, onChoose: create },
 * ]} />
 */
export function CommandPalette(props: CommandPaletteProps) {
  const {
    commands,
    onOpenChange,
    openKeys = "mod+k",
    rememberAs,
    onType,
    placeholder,
    pieces,
  } = props;
  const say = useWords(enSets);
  const portal = usePortal();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useValue(props.isOpen, false, onOpenChange);
  const [words, setWords] = useState("");
  const [at, setAt] = useState(0);
  const store = rememberAs && `kitaloo.commands.${rememberAs}`;
  const [used, setUsed] = useState<readonly string[]>(
    () => (store && typeof window !== "undefined" && recall(store, areWords)) || [],
  );
  const latest = useLatest({ commands, isOpen, setIsOpen, openKeys });
  useEffect(() => {
    const press = (event: globalThis.KeyboardEvent) => {
      const now = latest.current;
      if (event.defaultPrevented) return;
      if (now.openKeys && isPressed(event, now.openKeys)) {
        event.preventDefault();
        setWords("");
        setAt(0);
        return now.setIsOpen(!now.isOpen);
      }
      const one = now.commands.find((command) => command.keys && isPressed(event, command.keys));
      if (!one) return;
      event.preventDefault();
      one.onChoose();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [latest]);

  const isAsking = words.trim() !== "";
  const recent = isAsking
    ? []
    : used.slice(0, 4).flatMap((one) => commands.find((command) => command.id === one) ?? []);
  const found = isAsking
    ? commands
        .filter((one) => fits({ label: `${one.label} ${one.group ?? ""}`, hint: one.hint }, words))
        // Labels that begin with what was typed come first.
        .sort((a, b) => Number(begins(b, words)) - Number(begins(a, words)))
    : commands.filter((one) => !recent.includes(one));
  const rows = [
    ...recent.map((one) => ({ one, group: say("palette.recent") })),
    ...found.map((one) => ({ one, group: isAsking ? "" : (one.group ?? "") })),
  ];
  const go = (to: number) => {
    const next = rows.length ? (to + rows.length) % rows.length : 0;
    setAt(next);
    list.current
      ?.querySelector(`[data-at="${next}"]`)
      ?.scrollIntoView({ block: next ? "nearest" : "end" });
  };
  const choose = (one: Command) => {
    const next = [one.id, ...used.filter((other) => other !== one.id)].slice(0, 12);
    setUsed(next);
    if (store) keep(store, next);
    setIsOpen(false);
    setWords("");
    setAt(0);
    one.onChoose();
  };
  const press = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const moves: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1 };
    const to = moves[event.key];
    if (to !== undefined) {
      event.preventDefault();
      go(to);
    }
    const row = rows[at];
    if (event.key === "Enter" && row) {
      event.preventDefault();
      choose(row.one);
    }
  };
  return (
    <Base.Root open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
      <Base.Portal container={portal}>
        <Base.Backdrop data-k={VEIL} />
        <Base.Popup {...bit("palette", pieces?.popup)} aria-label={say("palette.title")}>
          <label data-k="palette-search">
            <IconSearch />
            <Bit
              as="input"
              k="palette-input"
              piece={pieces?.input}
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={id}
              aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
              aria-label={say("palette.title")}
              placeholder={placeholder ?? say("palette.title")}
              autoComplete="off"
              spellCheck={false}
              value={words}
              onKeyDown={press}
              onChange={(event) => {
                setWords(event.target.value);
                setAt(0);
                onType?.(event.target.value);
              }}
            />
            <Kbd keys="esc" />
          </label>
          <div
            data-k="palette-list"
            role="listbox"
            id={id}
            ref={list}
            aria-label={say("palette.title")}
          >
            {rows.map(({ one, group }, i) => (
              <div key={`${group}${one.id}`} role="presentation">
                {group && group !== rows[i - 1]?.group && <div data-popup-title="">{group}</div>}
                <Bit
                  k="palette-item"
                  piece={pieces?.item}
                  {...OPTION}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === at}
                  data-at={i}
                  data-highlighted={i === at || undefined}
                  onPointerMove={() => i !== at && setAt(i)}
                  onClick={() => choose(one)}
                >
                  {one.icon}
                  <span data-option-text="">{one.label}</span>
                  {one.keys && <Kbd keys={one.keys} />}
                </Bit>
              </div>
            ))}
            {!rows.length && <p data-popup-note="">{say("palette.none", { words })}</p>}
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
const begins = (one: Command, words: string) =>
  one.label.toLocaleLowerCase().startsWith(words.trim().toLocaleLowerCase());
