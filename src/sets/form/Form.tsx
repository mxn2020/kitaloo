import { type ReactNode, useEffect, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { enDesk } from "../../words/en/desk";
import { useWords } from "../../words/useWords";
import type { FormState } from "./useForm";

export interface FormProps<V extends object> {
  /** From `useForm`. */
  form: FormState<V>;
  children: ReactNode;
  /** Say what is saved: "Save address". Default "Save". */
  saveLabel?: string;
  /** More buttons beside it. */
  more?: ReactNode;
  /** The row with the button stays in sight while a long form scrolls. */
  isSticky?: boolean;
  /** Fields side by side where there is room. Long text, rows and hours take the whole width, and so does `<div data-wide>`. Default 1. */
  columns?: 1 | 2;
  className?: string;
  pieces?: Pieces<"root" | "fields" | "foot">;
}
/**
 * Fields that belong together, with one button. It names the faults and leads to the first, keeps a draft, shows
 * whether everything is saved, and nothing typed is ever lost when saving fails.
 *
 * @example
 * const form = useForm({
 *   start: { name: "", mail: "" },
 *   check: (v) => ({ mail: !v.mail.includes("@") && "Write the whole address" }),
 *   onSave: (v) => api.save(v),
 * });
 * <Form form={form} saveLabel="Save customer">
 *   <TextField label="Name" {...form.bind("name")} />
 *   <TextField label="Mail" {...form.bind("mail")} />
 * </Form>
 */
export function Form<V extends object>(props: FormProps<V>) {
  const { form, children, saveLabel, more, isSticky, columns = 1, className, pieces } = props;
  const say = useWords(enDesk);
  const root = useRef<HTMLFormElement>(null);
  const [isUnread, setIsUnread] = useState(false);
  useEffect(() => {
    setIsUnread(false);
  }, [form.values]);
  const wrong = Object.values(form.faults).filter(Boolean).length + Number(isUnread);
  const send = async () => {
    // A day that could not be read is not among the values: saving would lose it without a word.
    if (root.current?.querySelector("[data-unread]")) {
      form.look();
      setIsUnread(true);
    } else if (await form.save()) return;
    // The faults are drawn first; then the first one gets the keys.
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>(
          '[data-k="field"][data-invalid] :is(input, textarea, button:not([data-k="number-step"]), [tabindex="0"])',
        )
        ?.focus(),
    );
  };
  return (
    <Bit
      as="form"
      k="form"
      ref={root}
      noValidate
      className={className}
      piece={pieces?.root}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void send();
      }}
    >
      {form.hasDraft && (
        <Banner
          actions={
            <>
              <Button size="small" kind="main" onClick={form.takeDraft}>
                {say("form.draft.take")}
              </Button>
              <Button size="small" onClick={form.dropDraft}>
                {say("form.draft.drop")}
              </Button>
            </>
          }
        >
          {say("form.draft")}
        </Banner>
      )}
      <Bit k="form-fields" data-columns={columns} piece={pieces?.fields}>
        {children}
      </Bit>
      {form.trouble !== null && <Banner kind="bad">{form.trouble || say("form.failed")}</Banner>}
      <Bit k="form-foot" data-sticky={isSticky || undefined} piece={pieces?.foot}>
        <Button type="submit" kind="main" isBusy={form.isSaving}>
          {saveLabel ?? say("save")}
        </Button>
        {more}
        {(form.isChanged || form.canRestore) && !form.isSaving && (
          <Button kind="quiet" onClick={form.canRestore ? form.restore : form.reset}>
            {say(form.canRestore ? "form.redo" : "form.undo")}
          </Button>
        )}
        <span
          data-k="form-state"
          role="status"
          data-unsaved={form.isChanged || undefined}
          data-wrong={wrong > 0 || undefined}
        >
          {wrong > 0
            ? say("form.faults", { n: wrong })
            : form.isChanged
              ? say("form.unsaved")
              : form.savedAt && say("form.saved")}
        </span>
      </Bit>
    </Bit>
  );
}
