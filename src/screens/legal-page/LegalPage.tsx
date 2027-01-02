import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useKit } from "../../core/context";
import { sayWhen, stampOf } from "../../core/say";
import { Banner } from "../../parts/banner/Banner";
import { Link } from "../../parts/link/Link";
import { PageHead } from "../../sections/page-head/PageHead";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface LegalFact {
  label: string;
  /** Left out or empty, the page says that it is missing; nobody has to invent anything. */
  value?: ReactNode;
}
export interface LegalSection {
  /** Its address on the page: `#storage`. */
  id: string;
  title: string;
  content: ReactNode;
}
export interface LegalPageProps {
  title: ReactNode;
  lead?: ReactNode;
  updated?: Date;
  /** Who is behind it: name, address, register, VAT number, a way to write. */
  facts?: readonly LegalFact[];
  sections?: readonly LegalSection[];
  /** The list of contents. Default: from four sections on. */
  hasContents?: boolean;
  className?: string;
  pieces?: Pieces<"root" | "facts" | "section">;
}
const isMissing = (value: ReactNode) =>
  value === undefined || value === null || value === false || value === "";
/** Which facts still have no value, for a check before a release. */
export const missingFacts = (facts: readonly LegalFact[]): string[] =>
  facts.filter((one) => isMissing(one.value)).map((one) => one.label);

/**
 * Company details, privacy, terms: readable text with a list of contents and a date. A detail nobody filled in is named
 * on the page, so that a gap cannot go unseen. The kit brings no legal text: that is yours to write.
 *
 * @example
 * <LegalPage title="Company details" facts={[{ label: "Name", value: "Harbour Ltd" }, { label: "VAT number" }]} />
 */
export function LegalPage(props: LegalPageProps) {
  const { title, lead, updated, facts = [], sections = [], className, pieces } = props;
  const say = useWords(enSite);
  const { language } = useKit();
  const missing = missingFacts(facts);
  const hasContents = props.hasContents ?? sections.length >= 4;
  const day = sayWhen(updated, language, { dateStyle: "long" });
  return (
    <Bit k="legal" className={className} piece={pieces?.root}>
      <PageHead title={title} lead={lead} look="plain" />
      {missing.length > 0 && (
        <Banner kind="warn" title={say("legal.missing.title")}>
          {say("legal.missing.text", { list: new Intl.ListFormat(language).format(missing) })}
        </Banner>
      )}
      {facts.length > 0 && (
        <Bit as="dl" k="legal-facts" piece={pieces?.facts}>
          {facts.map((one) => (
            <div key={one.label} data-missing={isMissing(one.value) || undefined}>
              <dt>{one.label}</dt>
              <dd>{isMissing(one.value) ? say("legal.missing") : one.value}</dd>
            </div>
          ))}
        </Bit>
      )}
      {hasContents && (
        <nav data-k="legal-contents" aria-label={say("legal.contents")}>
          <p>{say("legal.contents")}</p>
          <ol>
            {sections.map((one) => (
              <li key={one.id}>
                <Link href={`#${one.id}`}>{one.title}</Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {sections.map((one) => (
        <Bit as="section" key={one.id} k="legal-section" id={one.id} piece={pieces?.section}>
          <h2 style={fit(one.title)}>{one.title}</h2>
          <div>{one.content}</div>
        </Bit>
      ))}
      {day && (
        <p data-k="legal-updated">
          <time dateTime={stampOf(updated)}>{say("legal.updated", { day })}</time>
        </p>
      )}
    </Bit>
  );
}
