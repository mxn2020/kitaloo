import { Button } from "kitaloo/button";
import { Changelog, type Release } from "kitaloo/changelog";
import { PageHead } from "kitaloo/page-head";
import made from "../made/changes.json";
import { REPO } from "../routes";
import { Rich } from "../show/Rich";
import { useSay } from "../words";

interface Made {
  version: string;
  day?: string;
  lead?: string;
  groups: readonly { kind?: string; points: readonly string[] }[];
}
const isKind = (kind: string | undefined): kind is "new" | "better" | "mended" | "todo" =>
  ["new", "better", "mended", "todo"].includes(kind ?? "");
/** Noon, so that no time zone makes it the day before. */
const releases: readonly Release[] = (made as readonly Made[]).map((one) => ({
  version: one.version,
  day: one.day ? new Date(`${one.day}T12:00:00`) : undefined,
  lead: one.lead && (
    <span lang="en">
      <Rich text={one.lead} />
    </span>
  ),
  groups: one.groups.map(({ kind, points }) => ({
    kind: isKind(kind) ? kind : undefined,
    points: points.map((point) => (
      <span key={point} lang="en">
        <Rich text={point} />
      </span>
    )),
  })),
}));
export default function Changes() {
  const say = useSay();
  return (
    <div className="stack">
      <PageHead
        title={say("changes.title")}
        lead={say("changes.lead")}
        actions={
          <Button as={<a href={`${REPO}/releases`} target="_blank" rel="noreferrer" />}>
            {say("changes.release")}
          </Button>
        }
      />
      <Changelog releases={releases} />
    </div>
  );
}
