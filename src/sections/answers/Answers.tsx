import { type ReactNode, useEffect, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { Accordion } from "../../parts/accordion/Accordion";
import { EmptyState } from "../../parts/empty-state/EmptyState";
import { SearchField } from "../../parts/search-field/SearchField";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface Answer {
  /** Short and lasting: it is the address of this answer (`/help#paying`). */
  id: string;
  question: string;
  answer: ReactNode;
  /** Answers with the same one stand together under it. */
  group?: string;
  /** Other words people look for, and the text of an answer that is not a plain string. */
  words?: string;
}
export interface AnswersProps {
  items: readonly Answer[];
  /** A field to search with. Default: from eight questions on. */
  canSearch?: boolean;
  /** When nothing was found: how to ask a person. */
  otherwise?: ReactNode;
  /** Level of the group titles. Default 2. */
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "group">;
}
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Every typed word must be somewhere, in any order. */
const fits = (one: Answer, words: string) => {
  const text = plain(
    `${one.question} ${one.group ?? ""} ${one.words ?? ""} ${typeof one.answer === "string" ? one.answer : ""}`,
  );
  return plain(words)
    .split(/\s+/)
    .every((word) => text.includes(word));
};
const idInAddress = () =>
  typeof location === "undefined" ? "" : decodeURIComponent(location.hash.slice(1) || "");
const safeId = () => {
  try {
    return idInAddress();
  } catch {
    return "";
  }
};
/**
 * Questions and answers in groups, with a search that looks into the answers too. An address with `#paying` opens that
 * answer and brings it into sight, so a mail can point to it.
 *
 * @example
 * <Answers items={[{ id: "paying", question: "How can I pay?", answer: "By card or bank transfer." }]} />
 */
export function Answers(props: AnswersProps) {
  const { items, otherwise, level = 2, className, pieces } = props;
  const say = useWords(enSite);
  const [words, setWords] = useState("");
  const [open, setOpen] = useState<readonly string[]>([]);
  const canSearch = props.canSearch ?? items.length >= 8;
  const isAsking = words.trim() !== "";
  const found = isAsking ? items.filter((one) => fits(one, words.trim())) : items;
  useEffect(() => {
    const show = () => {
      const id = safeId();
      if (!id) return;
      const place = document.getElementById(id);
      if (!place?.matches('[data-k="answers-anchor"]')) return;
      setOpen((old) => (old.includes(id) ? old : [...old, id]));
      place.scrollIntoView({ block: "start" });
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);
  const groups = [...new Set(found.map((one) => one.group ?? ""))];
  const Title = `h${level}` as const;
  return (
    <Bit k="answers" className={className} piece={pieces?.root}>
      {canSearch && (
        <div data-k="answers-search">
          <SearchField label={say("answers.search")} value={words} onChange={setWords} />
          <p role="status">{isAsking && say("answers.found", { n: found.length })}</p>
        </div>
      )}
      {!found.length && (
        <EmptyState title={say("answers.none", { words: words.trim().slice(0, 80) })}>
          {otherwise}
        </EmptyState>
      )}
      {groups.map((group) => (
        <Bit as="section" key={group} k="answers-group" piece={pieces?.group}>
          {group && <Title style={fit(group)}>{group}</Title>}
          <Accordion
            level={group ? ((level + 1) as 3 | 4) : level}
            value={open}
            onChange={setOpen}
            items={found
              .filter((one) => (one.group ?? "") === group)
              .map((one) => ({
                value: one.id,
                title: (
                  <span data-k="answers-anchor" id={one.id}>
                    {one.question}
                  </span>
                ),
                content: one.answer,
              }))}
          />
        </Bit>
      ))}
    </Bit>
  );
}
