import { type ReactNode, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { useValue } from "../../core/useValue";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconButton } from "../icon-button/IconButton";
import { IconClose, IconFile, IconUpload } from "../icon/icons";

export interface FileDropProps extends Omit<FieldShared, "look"> {
  value?: readonly File[];
  onChange?: (files: readonly File[]) => void;
  /** As the browser knows it: "image/*,.pdf". */
  accept?: string;
  /** Bytes one file may have. */
  mostBytes?: number;
  /** How many files. Default 1. */
  most?: number;
  /** Words in the area in place of the usual ones. */
  children?: ReactNode;
  className?: string;
  pieces?: Pieces<FieldPiece | "area" | "file">;
}
const NONE: readonly File[] = [];
/** "1.2 MB", in the numbers of the language. */
export function sizeOf(bytes: number, language: string): string {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;
  const step = Math.min(3, Math.floor(Math.log(Math.max(1, bytes)) / Math.log(1000)));
  return new Intl.NumberFormat(language, {
    style: "unit",
    unit: units[step] ?? "byte",
    maximumFractionDigits: step > 1 ? 1 : 0,
  }).format(bytes / 1000 ** step);
}
function isTaken(file: File, accept: string | undefined): boolean {
  if (!accept) return true;
  return accept.split(",").some((raw) => {
    const one = raw.trim().toLowerCase();
    if (one.startsWith(".")) return file.name.toLowerCase().endsWith(one);
    return one.endsWith("/*") ? file.type.startsWith(one.slice(0, -1)) : file.type === one;
  });
}
/**
 * Files by dropping, choosing or pasting. What is too large or of the wrong kind is refused with its name; the rest is
 * kept.
 *
 * @example
 * <FileDrop label="Receipts" accept="image/*,.pdf" most={5} value={files} onChange={setFiles} />
 */
export function FileDrop(props: FileDropProps) {
  const { value, onChange, accept, mostBytes, most = 1, children, pieces } = props;
  const say = useWords(enParts);
  const { language } = useKit();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useValue(value, NONE, onChange);
  const [isOver, setIsOver] = useState(false);
  const [fault, setFault] = useState("");
  const add = (list: FileList | null) => {
    if (!list?.length || props.isDisabled) return;
    const faults: string[] = [];
    const good = [...list].filter((file) => {
      const { name } = file;
      if (!isTaken(file, accept)) faults.push(say("file.kind", { name }));
      else if (mostBytes && file.size > mostBytes)
        faults.push(say("file.big", { name, most: sizeOf(mostBytes, language) }));
      else return true;
      return false;
    });
    const all = most === 1 ? good.slice(0, 1) : [...files, ...good];
    if (all.length > most) faults.push(say("file.many", { most }));
    setFault(faults.join(" "));
    if (good.length) setFiles(all.slice(0, most));
  };
  return (
    <Field {...props} error={props.error ?? (fault || undefined)} isGroup>
      <Bit
        k="file-drop"
        data-over={isOver || undefined}
        piece={pieces?.area}
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          add(event.dataTransfer.files);
        }}
        onPaste={(event) => add(event.clipboardData.files)}
      >
        <button
          type="button"
          data-k="file-drop-button"
          disabled={props.isDisabled}
          onClick={() => input.current?.click()}
        >
          <IconUpload size="1.75em" />
          <span>
            {isOver
              ? say("file.here")
              : (children ?? say(most === 1 ? "file.single" : "file.drop"))}
          </span>
        </button>
        <input
          ref={input}
          type="file"
          aria-label={say(most === 1 ? "file.single" : "file.drop")}
          hidden
          accept={accept}
          multiple={most > 1}
          onChange={(event) => {
            add(event.target.files);
            event.target.value = "";
          }}
        />
      </Bit>
      {files.length > 0 && (
        <ul data-k="file-list">
          {files.map((file, i) => (
            <Bit as="li" k="file" key={`${file.name}${i}`} piece={pieces?.file}>
              <IconFile />
              <span>{file.name}</span>
              <small>{sizeOf(file.size, language)}</small>
              <IconButton
                label={say("remove", { name: file.name })}
                size="small"
                onClick={() => setFiles(files.filter((one) => one !== file))}
              >
                <IconClose />
              </IconButton>
            </Bit>
          ))}
        </ul>
      )}
    </Field>
  );
}
