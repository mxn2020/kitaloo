import { useMemo, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { enSets } from "../../words/en/sets";
import { useWords } from "../../words/useWords";
import { type Change, compareLines, compareWords } from "./compare";

export interface DiffProps {
  before: string;
  after: string;
  /**
   * words: one text with the changes marked, for prose · lines: numbered lines, for code · beside: two columns where
   * there is room
   */
  kind?: "words" | "lines" | "beside";
  /** Unchanged lines around a change; the rest folds away. Default 3. */
  around?: number;
  className?: string;
  pieces?: Pieces<"root" | "new" | "gone">;
}
/**
 * What changed between two texts. New is underlined, gone is struck through: the colours only help.
 *
 * @example
 * <Diff before={saved} after={proposed} />
 */
export function Diff({ before, after, kind = "words", around = 3, className, pieces }: DiffProps) {
  const say = useWords(enSets);
  if (before === after)
    return (
      <p data-k="diff-same" className={className}>
        {say("diff.same")}
      </p>
    );
  if (kind === "lines")
    return <Lines {...{ before, after, around, pieces }} {...(className ? { className } : {})} />;
  if (kind === "beside")
    return (
      <Bit k="diff" data-kind="beside" className={className} piece={pieces?.root}>
        {(["gone", "new"] as const).map((side) => (
          <div key={side} data-k="diff-side">
            <strong>{say(side === "gone" ? "diff.before" : "diff.after")}</strong>
            <Words
              changes={compareWords(before, after).filter(
                (one) => one.is === "same" || one.is === side,
              )}
              pieces={pieces}
            />
          </div>
        ))}
      </Bit>
    );
  return (
    <Bit k="diff" data-kind="words" className={className} piece={pieces?.root}>
      <Words changes={compareWords(before, after)} pieces={pieces} />
    </Bit>
  );
}
function Words({ changes, pieces }: { changes: readonly Change[]; pieces: DiffProps["pieces"] }) {
  return (
    <div data-k="diff-words">
      {changes.map((one, i) =>
        one.is === "same" ? (
          <span key={i}>{one.text}</span>
        ) : (
          <Bit
            key={i}
            as={one.is === "new" ? "ins" : "del"}
            k={`diff-${one.is}`}
            piece={pieces?.[one.is]}
          >
            {one.text}
          </Bit>
        ),
      )}
    </div>
  );
}
interface Row extends Change {
  old?: number;
  now?: number;
}
function Lines({ before, after, around = 3, className, pieces }: DiffProps) {
  const say = useWords(enSets);
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const rows = useMemo(() => {
    let old = 0;
    let now = 0;
    return compareLines(before, after).map((one): Row => {
      if (one.is !== "new") old++;
      if (one.is !== "gone") now++;
      return {
        ...one,
        ...(one.is === "new" ? {} : { old }),
        ...(one.is === "gone" ? {} : { now }),
      };
    });
  }, [before, after]);
  const groups = useMemo(() => {
    const isNear = rows.map((_, i) =>
      rows.slice(Math.max(0, i - around), i + around + 1).some((one) => one.is !== "same"),
    );
    const out: { at: number; isNear: boolean; rows: Row[] }[] = [];
    rows.forEach((row, i) => {
      const last = out.at(-1);
      if (last && last.isNear === isNear[i]) last.rows.push(row);
      else out.push({ at: i, isNear: Boolean(isNear[i]), rows: [row] });
    });
    return out;
  }, [rows, around]);
  return (
    <Bit k="diff" data-kind="lines" className={className} piece={pieces?.root}>
      <table>
        {groups.map((group) => (
          <tbody key={group.at}>
            {!group.isNear && group.rows.length > 2 && !open.has(group.at) ? (
              <tr>
                <td colSpan={4}>
                  <button
                    type="button"
                    data-k="diff-more"
                    onClick={() => setOpen(new Set([...open, group.at]))}
                  >
                    {say("diff.hidden", { n: group.rows.length })}
                  </button>
                </td>
              </tr>
            ) : (
              group.rows.map((row, i) => (
                <tr key={i} data-k="diff-line" data-is={row.is}>
                  <td>{row.old}</td>
                  <td>{row.now}</td>
                  <td
                    aria-label={
                      row.is === "same"
                        ? undefined
                        : say(row.is === "new" ? "diff.added" : "diff.removed")
                    }
                  >
                    {row.is === "new" ? "+" : row.is === "gone" ? "−" : ""}
                  </td>
                  <td>{row.text || " "}</td>
                </tr>
              ))
            )}
          </tbody>
        ))}
      </table>
    </Bit>
  );
}
