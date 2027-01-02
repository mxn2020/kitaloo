import { Suspense, useState } from "react";
import { EmptyState } from "kitaloo/empty-state";
import { PageCatcher } from "kitaloo/page-catcher";
import { PageHead } from "kitaloo/page-head";
import { SearchField } from "kitaloo/search-field";
import { Skeleton } from "kitaloo/skeleton";
import { ALSO } from "../also";
import { examples } from "../examples";
import { LEVELS } from "../parts";
import { searchParts } from "../search";
import { useSite } from "../store";
import { useSay } from "../words";
import { type PartInfo, partInfos } from "../what";
import { Seen } from "../show/Seen";

const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[\s-]/g, "").toLowerCase();

function Tile({ part, number }: { part: PartInfo; number: number }) {
  const { language } = useSite();
  const Example = examples[part.name];
  const weight = part.size.js + part.size.css;
  return (
    <article className="tile" data-level={part.level}>
      <h3>
        <a className="tile-link" href={`/parts/${part.name}`}>
          <b>{number}</b> {part.title}
        </a>
        <small>{weight.toLocaleString(language, { maximumFractionDigits: 1 })} kB</small>
      </h3>
      <div className="tile-stage">
        <Seen>
          <PageCatcher>
            <Suspense fallback={<Skeleton lines={2} />}>{Example && <Example />}</Suspense>
          </PageCatcher>
        </Seen>
      </div>
    </article>
  );
}
/** The same search as assistants have, best first. One or two letters, or a piece from the middle of a word: as written. */
function find(words: string): readonly PartInfo[] {
  const wanted = plain(words);
  const found = wanted.length > 2 ? searchParts(partInfos, words) : [];
  if (found.length) return found;
  return partInfos.filter((one) =>
    plain(one.title + (ALSO[one.name] ?? "") + one.what).includes(wanted),
  );
}
const Tiles = ({ list, level }: { list: readonly PartInfo[]; level?: string }) => (
  <div className="tiles" data-level={level}>
    {list.map((one) => (
      <Tile key={one.name} part={one} number={partInfos.indexOf(one) + 1} />
    ))}
  </div>
);
export default function Parts() {
  const say = useSay();
  const [words, setWords] = useState("");
  const isSearching = plain(words) !== "";
  const found = isSearching ? find(words) : partInfos;
  return (
    <div className="stack">
      <PageHead title={say("parts.title")} lead={say("parts.lead")} />
      <SearchField label={say("parts.search")} value={words} onChange={setWords} />
      {!found.length && <EmptyState title={say("parts.none")} />}
      {isSearching && <Tiles list={found} />}
      {(isSearching ? [] : LEVELS).map((level) => {
        const list = found.filter((one) => one.level === level);
        return (
          list.length > 0 && (
            <section key={level} className="level">
              <div className="caption">
                <h2>{say(`level.${level}`)}</h2>
                <p>{say(`level.${level}.lead`)}</p>
              </div>
              <Tiles list={list} level={level} />
            </section>
          )
        );
      })}
    </div>
  );
}
