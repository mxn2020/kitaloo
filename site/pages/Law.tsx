import { LegalPage } from "kitaloo/legal-page";
import { Link } from "kitaloo/link";
import { COMPANY } from "../company";
import { REPO } from "../routes";
import { useSite } from "../store";
import { LAW } from "../words/law";

/** The day the texts were last changed, not the day of the build. */
const UPDATED = new Date("2027-01-02T12:00:00");
const paragraphs = (text: readonly string[]) => text.map((one) => <p key={one}>{one}</p>);

export function Legal() {
  const { legal } = LAW[useSite().language];
  return (
    <LegalPage
      title={legal.title}
      lead={legal.lead}
      updated={UPDATED}
      facts={[
        { label: legal.name, value: COMPANY.name },
        { label: legal.address, value: COMPANY.address },
        { label: legal.register, value: COMPANY.register },
        { label: legal.vat, value: COMPANY.vat },
        { label: legal.mail, value: COMPANY.mail },
        {
          label: legal.write,
          value: (
            <Link href={`${REPO}/issues`} target="_blank">
              {legal.issues}
            </Link>
          ),
        },
      ]}
      sections={legal.parts.map((one) => ({
        id: one.id,
        title: one.title,
        content: (
          <>
            {paragraphs(one.text)}
            {one.id === "licence" && (
              <p>
                <Link href={`${REPO}/blob/main/LICENSE`} target="_blank">
                  LICENSE
                </Link>
              </p>
            )}
          </>
        ),
      }))}
    />
  );
}
export function Privacy() {
  const { language } = useSite();
  const { privacy, legal } = LAW[language];
  return (
    <div className="stack">
      <LegalPage
        title={privacy.title}
        lead={privacy.lead}
        updated={UPDATED}
        sections={privacy.parts.map((one) => ({ ...one, content: paragraphs(one.text) }))}
      />
      <p>
        <a href="/legal">{legal.title}</a>
      </p>
    </div>
  );
}
