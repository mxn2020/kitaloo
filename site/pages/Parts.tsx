import { Suspense, useState } from "react";
import { EmptyState } from "kitaloo/empty-state";
import { PageCatcher } from "kitaloo/page-catcher";
import { PageHead } from "kitaloo/page-head";
import { SearchField } from "kitaloo/search-field";
import { Skeleton } from "kitaloo/skeleton";
import { ALSO } from "../also";
import { examples } from "../examples";
import { LEVELS } from "../parts";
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
export default function Parts() {
  const say = useSay();
  const [words, setWords] = useState("");
  const wanted = plain(words);
  const found = partInfos.filter((one) =>
    plain(one.title + (ALSO[one.name] ?? "") + one.what).includes(wanted),
  );
  return (
    <div className="stack">
      <PageHead title={say("parts.title")} lead={say("parts.lead")} />
      <SearchField label={say("parts.search")} value={words} onChange={setWords} />
      {!found.length && <EmptyState title={say("parts.none")} />}
      {LEVELS.map((level) => {
        const list = found.filter((one) => one.level === level);
        return (
          list.length > 0 && (
            <section key={level} className="level">
              <div className="caption">
                <h2>{say(`level.${level}`)}</h2>
                <p>{say(`level.${level}.lead`)}</p>
              </div>
              <div className="tiles" data-level={level}>
                {list.map((one) => (
                  <Tile key={one.name} part={one} number={partInfos.indexOf(one) + 1} />
                ))}
              </div>
            </section>
          )
        );
      })}
    </div>
  );
}
