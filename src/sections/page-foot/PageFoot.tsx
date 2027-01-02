import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { Link } from "../../parts/link/Link";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface FootLink {
  label: ReactNode;
  href: string;
  /** Leads away from here and opens beside this page. */
  isOutside?: boolean;
}
export interface FootGroup {
  title: ReactNode;
  links: readonly FootLink[];
}
export interface PageFootProps {
  /** Name or logo. */
  brand?: ReactNode;
  /** One sentence about what this is. */
  lead?: ReactNode;
  groups: readonly FootGroup[];
  /** The last line: year and company, prices with VAT. */
  small?: ReactNode;
  /** Beside the last line: language, light and dark. */
  tools?: ReactNode;
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "group" | "link" | "small">;
}
/**
 * The lower end of a website: where else one can go, and who is behind it. Privacy, terms and contact belong here,
 * since people and the law look for them at this place.
 *
 * @example
 * <PageFoot brand="Harbour" groups={[{ title: "Law", links: [{ label: "Privacy", href: "/privacy" }] }]} small="© 2027 Harbour" />
 */
export function PageFoot(props: PageFootProps) {
  const { brand, lead, groups, small, tools, level = 2, className, pieces } = props;
  const say = useWords(enSite);
  const Title = `h${level}` as const;
  return (
    <Bit k="page-foot" className={className} piece={pieces?.root}>
      <div data-k="foot-top">
        {(brand || lead) && (
          <div data-k="foot-brand">
            {brand && <div>{brand}</div>}
            {lead && <p>{lead}</p>}
          </div>
        )}
        <nav data-k="foot-groups" aria-label={say("foot.label")}>
          {groups.map((group, i) => (
            <Bit key={i} k="foot-group" piece={pieces?.group}>
              <Title>{group.title}</Title>
              <ul>
                {group.links.map((one) => (
                  <li key={one.href}>
                    <Link
                      kind="quiet"
                      href={one.href}
                      target={one.isOutside ? "_blank" : undefined}
                      pieces={{ root: pieces?.link }}
                    >
                      {one.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Bit>
          ))}
        </nav>
      </div>
      {(small || tools) && (
        <div data-k="foot-end">
          {small && (
            <Bit k="foot-small" piece={pieces?.small}>
              {small}
            </Bit>
          )}
          {tools}
        </div>
      )}
    </Bit>
  );
}
