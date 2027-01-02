import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit, useLatest } from "../../core/context";
import { keep, recall, trouble } from "../../core/save";
import { sizeOf } from "../../parts/file-drop/FileDrop";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconClip, IconClose, IconFile, IconSend } from "../../parts/icon/icons";
import { OPTION, POPUP } from "../../parts/popup/popup";
import { enTalk } from "../../words/en/talk";
import { useWords } from "../../words/useWords";
import { askedAt, suggested, type Suggestion } from "./suggest";

export interface Written {
  text: string;
  files: readonly File[];
}
export interface ComposerProps {
  /** Sends it. When it throws, text and files stay and the message is shown. */
  onSend: (written: Written) => unknown;
  /** Words for the empty field and for screen readers: "Write to the harbour team". */
  label?: string;
  /** People and things after "@". */
  people?: readonly Suggestion[];
  /** Commands after "/" at the beginning. */
  commands?: readonly Suggestion[];
  canAddFiles?: boolean;
  /** Keeps what is not sent yet on this device under this name. */
  draft?: string;
  /** Somebody is typing. */
  onType?: () => void;
  /** Above the text: what is answered, for instance. */
  above?: ReactNode;
  /** More buttons beside the clip. */
  tools?: ReactNode;
  most?: number;
  className?: string;
  pieces?: Pieces<"root" | "input" | "list" | "file">;
}
const isText = (value: unknown): value is string => typeof value === "string";
const hasKeys = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
/**
 * The field one writes messages in: it grows, names people with @, runs commands with /, takes files by clip, paste
 * and drop, and keeps a draft. Enter sends at a desk; on a phone Enter makes a new line and the button sends.
 *
 * @example
 * <Composer label="Write to the team" people={members} draft={room.id} canAddFiles onSend={send} />
 */
export function Composer(props: ComposerProps) {
  const { onSend, people = [], commands = [], canAddFiles, draft, onType, above, tools } = props;
  const { most = 8000, className, pieces } = props;
  const say = useWords(enTalk);
  const { language } = useKit();
  const id = useId();
  const key = draft && `kitaloo.writing.${draft}`;
  const box = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(
    () => (key && typeof window !== "undefined" && recall(key, isText)) || "",
  );
  const [files, setFiles] = useState<readonly File[]>([]);
  const [caret, setCaret] = useState(0);
  const [at, setAt] = useState(0);
  const [isShut, setIsShut] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [fault, setFault] = useState<string>();
  const write = useLatest(setText);
  useEffect(() => {
    if (key) keep(key, text || undefined);
  }, [key, text]);

  const asked = isShut ? null : askedAt(text, caret);
  const choices = asked ? suggested(asked, asked.sign === "@" ? people : commands) : [];
  const label = props.label ?? say("composer.label");
  const isEmpty = !text.trim() && !files.length;
  const place = (next: string, to: number) => {
    setText(next);
    setCaret(to);
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(to, to);
    });
  };
  const choose = (one: Suggestion) => {
    if (!asked) return;
    setAt(0);
    if (one.onChoose) {
      place("", 0);
      return one.onChoose();
    }
    const start = `${text.slice(0, asked.from)}${asked.sign}${one.value} `;
    place(start + text.slice(caret), start.length);
  };
  const send = async () => {
    if (isEmpty || isBusy) return;
    setIsBusy(true);
    const wrong = await trouble(() => onSend({ text: text.trim(), files }), say("composer.failed"));
    setIsBusy(false);
    setFault(wrong);
    if (wrong) return;
    write.current("");
    setFiles([]);
    setCaret(0);
    box.current?.focus();
  };
  const press = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    const one = choices[at];
    if (one) {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (step) {
        event.preventDefault();
        return setAt((at + step + choices.length) % choices.length);
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        return choose(one);
      }
      if (event.key === "Escape") {
        event.stopPropagation();
        return setIsShut(true);
      }
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    if (!hasKeys() && !event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    void send();
  };
  const add = (list: FileList | null) => {
    if (canAddFiles && list?.length) setFiles([...files, ...list]);
  };
  return (
    <Bit
      as="form"
      k="composer"
      className={className}
      piece={pieces?.root}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void send();
      }}
      onDragOver={(event) => canAddFiles && event.preventDefault()}
      onDrop={(event) => {
        if (!canAddFiles) return;
        event.preventDefault();
        add(event.dataTransfer.files);
      }}
    >
      {choices.length > 0 && (
        <Bit
          k="composer-list"
          {...POPUP}
          piece={pieces?.list}
          id={id}
          role="listbox"
          aria-label={say(asked?.sign === "@" ? "composer.people" : "composer.commands")}
        >
          {choices.map((one, i) => (
            <div
              key={one.value}
              {...OPTION}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              data-highlighted={i === at || undefined}
              onPointerMove={() => i !== at && setAt(i)}
              // The field keeps the focus, so that the phone's keys stay open.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(one)}
            >
              {one.icon}
              <span data-option-text="">
                {asked?.sign === "/" ? `/${one.value}` : one.label}
                {one.hint && <small>{one.hint}</small>}
              </span>
            </div>
          ))}
        </Bit>
      )}
      {above}
      {files.length > 0 && (
        <ul data-k="composer-files">
          {files.map((file, i) => (
            <Bit as="li" k="composer-file" key={`${file.name}${i}`} piece={pieces?.file}>
              <IconFile />
              <span>{file.name}</span>
              <small>{sizeOf(file.size, language)}</small>
              <IconButton
                size="small"
                label={say("composer.remove", { name: file.name })}
                onClick={() => setFiles(files.filter((one) => one !== file))}
              >
                <IconClose />
              </IconButton>
            </Bit>
          ))}
        </ul>
      )}
      <div data-k="composer-row">
        {canAddFiles && (
          <>
            <input
              ref={picker}
              type="file"
              aria-label={say("composer.files")}
              multiple
              hidden
              onChange={(event) => {
                add(event.target.files);
                event.target.value = "";
              }}
            />
            <IconButton label={say("composer.files")} onClick={() => picker.current?.click()}>
              <IconClip />
            </IconButton>
          </>
        )}
        {tools}
        <Bit
          as="textarea"
          k="composer-input"
          ref={box}
          piece={pieces?.input}
          rows={1}
          value={text}
          maxLength={most}
          aria-label={label}
          placeholder={label}
          title={say("composer.hint")}
          role={choices.length ? "combobox" : undefined}
          aria-expanded={choices.length ? true : undefined}
          aria-controls={choices.length ? id : undefined}
          aria-activedescendant={choices.length ? `${id}-${at}` : undefined}
          onChange={(event) => {
            setText(event.target.value);
            setCaret(event.target.selectionStart);
            setIsShut(false);
            setAt(0);
            setFault(undefined);
            onType?.();
          }}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
          onPaste={(event) => {
            if (!canAddFiles || !event.clipboardData.files.length) return;
            event.preventDefault();
            add(event.clipboardData.files);
          }}
          onKeyDown={press}
        />
        <IconButton
          type="submit"
          label={say("composer.send")}
          kind="main"
          isBusy={isBusy}
          disabled={isEmpty}
        >
          <IconSend />
        </IconButton>
      </div>
      {fault && (
        <p data-k="composer-fault" role="alert">
          {fault}
        </p>
      )}
    </Bit>
  );
}
