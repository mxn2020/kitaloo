import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { sayWhen, stampOf } from "../../core/say";
import { Badge } from "../../parts/badge/Badge";
import { Button } from "../../parts/button/Button";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface ReleaseGroup {
  /** new, better, mended, todo: what people have to do themselves. */
  kind?: "new" | "better" | "mended" | "todo";
  /** In place of the usual word for the kind. */
  title?: ReactNode;
  points: readonly ReactNode[];
}
export interface Release {
  /** "1.4.0"; its address is `#v1.4.0`. */
  version: string;
  day?: Date;
  /** What it is about in a few words. */
  title?: ReactNode;
  lead?: ReactNode;
  groups: readonly ReleaseGroup[];
}
export interface ChangelogProps {
  /** The newest first. */
  releases: readonly Release[];
  /** So many are shown at first. Default 5. */
  most?: number;
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "release" | "title" | "group">;
}
/**
 * What is new, version by version: short points in plain words, and what people have to do themselves stands out.
 *
 * @example
 * <Changelog releases={[{ version: "1.4.0", day, groups: [{ kind: "new", points: ["Bills as PDF"] }] }]} />
 */
export function Changelog(props: ChangelogProps) {
  const { releases, most = 5, level = 2, className, pieces } = props;
  const say = useWords(enSite);
  const { language } = useKit();
  const [shown, setShown] = useState(most);
  const Title = `h${level}` as const;
  const Small = level === 2 ? "h3" : "h4";
  if (!releases.length) return <p data-k="changelog-none">{say("changes.none")}</p>;
  return (
    <Bit k="changelog" className={className} piece={pieces?.root}>
      {releases.slice(0, shown).map((one, i) => (
        <Bit
          as="article"
          key={one.version}
          k="release"
          id={`v${one.version}`}
          piece={pieces?.release}
        >
          <header data-k="release-head">
            <Title data-k="release-version">{one.version}</Title>
            {i === 0 && <Badge kind="accent">{say("changes.newest")}</Badge>}
            {stampOf(one.day) && (
              <time dateTime={stampOf(one.day)}>
                {sayWhen(one.day, language, { dateStyle: "long" })}
              </time>
            )}
          </header>
          <div data-k="release-body">
            {one.title && (
              <Bit as="p" k="release-title" piece={pieces?.title}>
                {one.title}
              </Bit>
            )}
            {one.lead && <p data-k="release-lead">{one.lead}</p>}
            {one.groups.map((group, at) => (
              <Bit key={at} k="release-group" data-kind={group.kind} piece={pieces?.group}>
                {(group.title ?? group.kind) && (
                  <Small>{group.title ?? (group.kind && say(`changes.${group.kind}`))}</Small>
                )}
                <ul>
                  {group.points.map((point, n) => (
                    <li key={n}>{point}</li>
                  ))}
                </ul>
              </Bit>
            ))}
          </div>
        </Bit>
      ))}
      {releases.length > shown && (
        <Button onClick={() => setShown(shown + most)}>{say("changes.older")}</Button>
      )}
    </Bit>
  );
}
