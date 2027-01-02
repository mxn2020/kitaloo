import { PageFoot } from "kitaloo/page-foot";
import { Mark } from "./marks";
import { REPO } from "./routes";
import { useSay } from "./words";

export function Foot() {
  const say = useSay();
  return (
    <PageFoot
      brand={
        <span className="row">
          <Mark /> Kitaloo
        </span>
      }
      lead={say("foot.lead")}
      groups={[
        {
          title: say("foot.kit"),
          links: [
            { label: say("nav.parts"), href: "/parts" },
            { label: say("nav.looks"), href: "/looks" },
            { label: say("nav.guide"), href: "/guide" },
            { label: say("example.title"), href: "/example" },
            { label: say("nav.assistant"), href: "/assistant" },
          ],
        },
        {
          title: say("foot.more"),
          links: [
            { label: say("nav.help"), href: "/help" },
            { label: say("nav.changes"), href: "/changes" },
            { label: say("nav.github"), href: REPO, isOutside: true },
            { label: say("nav.issues"), href: `${REPO}/issues`, isOutside: true },
          ],
        },
        {
          title: say("foot.law"),
          links: [
            { label: say("nav.privacy"), href: "/privacy" },
            { label: say("nav.legal"), href: "/legal" },
          ],
        },
      ]}
      small={say("foot.small")}
    />
  );
}
