import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLatest } from "../../core/context";
import { keep, recall } from "../../core/save";

/** What is wrong, by field. A field without an entry, or with an empty one, is fine. */
export type Faults<V> = { [K in keyof V]?: string | false | undefined };
export interface FormOptions<V extends object> {
  /** The values at the beginning, and the ones "Undo changes" goes back to. */
  start: V;
  /** Looks at all values and says what is wrong. */
  check?: (values: V) => Faults<V>;
  /**
   * Saves. It may take time. Answer with faults by field when the server refuses something ("This address is taken"),
   * or throw: the message is shown and nothing typed is lost.
   */
  onSave: (values: V) => void | Faults<V> | Promise<void | Faults<V>>;
  /** Keeps what is typed on this device under this name until it is saved. Never for passwords. */
  draft?: string;
}
/** What a field of the kit needs. */
export interface Bound<T> {
  name: string;
  value: T;
  onChange: (value: T) => void;
  error?: string;
}
export interface FormState<V extends object> {
  values: V;
  /** Spread it on a field: `<TextField label="Name" {...form.bind("name")} />`. */
  bind: <K extends keyof V & string>(name: K) => Bound<V[K]>;
  set: (more: Partial<V>) => void;
  faults: Faults<V>;
  /** Something is typed that is not saved. */
  isChanged: boolean;
  isSaving: boolean;
  savedAt: Date | null;
  /** What went wrong while saving, when it belongs to no field. */
  trouble: string | null;
  save: () => Promise<boolean>;
  /** Shows what is wrong without saving; true when nothing is. */
  look: () => boolean;
  /** Puts everything back to what was saved last. */
  reset: () => void;
  /** `reset` was pressed and nothing typed since: `restore` brings back what was there. */
  canRestore: boolean;
  restore: () => void;
  /** There is an older draft; take it or drop it. */
  hasDraft: boolean;
  takeDraft: () => void;
  dropDraft: () => void;
}
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isSame = (one: object, two: object) => JSON.stringify(one) === JSON.stringify(two);
const hasFaults = (faults: object) => Object.values(faults).some(Boolean);

const unsaved = new Set<object>();
/**
 * Is there a form on the page with something typed that is not saved? The browser asks by itself before the page is
 * closed; before your own router goes on, or a sheet closes, ask with this.
 *
 * @example
 * <Kit onGo={async (to) => { if (!hasUnsaved() || (await confirm({ title: "Leave without saving?", doLabel: "Leave" }))) go(to); }}>
 */
export const hasUnsaved = (): boolean => unsaved.size > 0;
/**
 * Holds the values of a form, checks them, keeps a draft and warns before the page is closed with unsaved work; inside
 * the app `hasUnsaved` tells. Faults appear when
 * somebody tries to save, and disappear while they are being repaired: nobody is scolded in the middle of a word.
 */
export function useForm<V extends object>(options: FormOptions<V>): FormState<V> {
  const { draft } = options;
  const latest = useLatest(options);
  const [base, setBase] = useState(options.start);
  const [values, setValues] = useState(options.start);
  const [hasTried, setHasTried] = useState(false);
  const [refused, setRefused] = useState<Faults<V>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [trouble, setTrouble] = useState<string | null>(null);
  const [undone, setUndone] = useState<V | null>(null);
  const key = draft && `kitaloo.draft.${draft}`;
  const [found, setFound] = useState<Record<string, unknown> | undefined>(() =>
    key && typeof window !== "undefined" ? recall(key, isObject) : undefined,
  );
  const isChanged = useMemo(() => !isSame(values, base), [values, base]);
  const isBusy = useRef(false);

  useEffect(() => {
    if (!key || found) return;
    const timer = setTimeout(() => keep(key, isChanged ? values : undefined), 400);
    return () => clearTimeout(timer);
  }, [key, found, values, isChanged]);
  useEffect(() => {
    if (!isChanged) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    unsaved.add(warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      unsaved.delete(warn);
    };
  }, [isChanged]);

  const set = useCallback((more: Partial<V>) => {
    setValues((old) => ({ ...old, ...more }));
    setRefused((old) => {
      const left = { ...old };
      for (const name of Object.keys(more)) delete left[name as keyof V];
      return left;
    });
    setTrouble(null);
    setUndone(null);
  }, []);
  const faults: Faults<V> = {
    ...(hasTried ? options.check?.(values) : undefined),
    ...refused,
  };
  const look = () => {
    setHasTried(true);
    setTrouble(null);
    setRefused({});
    return !hasFaults(latest.current.check?.(values) ?? {});
  };
  const save = async () => {
    if (isBusy.current || !look()) return false;
    isBusy.current = true;
    setIsSaving(true);
    try {
      const answer = await latest.current.onSave(values);
      if (answer && hasFaults(answer)) {
        setRefused(answer);
        return false;
      }
      setBase(values);
      setHasTried(false);
      setSavedAt(new Date());
      if (key) keep(key, undefined);
      return true;
    } catch (error) {
      setTrouble(error instanceof Error ? error.message : "");
      return false;
    } finally {
      isBusy.current = false;
      setIsSaving(false);
    }
  };
  return {
    values,
    bind: (name) => ({
      name,
      value: values[name],
      onChange: (value) => set({ [name]: value } as unknown as Partial<V>),
      error: faults[name] || undefined,
    }),
    set,
    faults,
    isChanged,
    isSaving,
    savedAt,
    trouble,
    save,
    look,
    reset: () => {
      if (isChanged) setUndone(values);
      setValues(base);
      setHasTried(false);
      setRefused({});
      setTrouble(null);
    },
    canRestore: undone !== null,
    restore: () => {
      if (undone) set(undone);
    },
    hasDraft: found !== undefined,
    takeDraft: () => {
      if (found) setValues({ ...base, ...(found as Partial<V>) });
      setFound(undefined);
    },
    dropDraft: () => {
      if (key) keep(key, undefined);
      setFound(undefined);
    },
  };
}
