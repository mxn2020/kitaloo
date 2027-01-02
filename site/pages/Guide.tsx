import { PageHead } from "kitaloo/page-head";
import { Code } from "../show/Code";
import { GUIDE_CODE } from "../show/guide-code";
import { useSite } from "../store";
import { GUIDE } from "../words/guide";

export default function Guide() {
  const { language } = useSite();
  const { title, lead, steps } = GUIDE[language];
  return (
    <div className="stack">
      <PageHead title={title} lead={lead} />
      <ol className="ways">
        {steps.map((one) => (
          <li key={one.id} id={one.id}>
            <div>
              <h2>{one.title}</h2>
              <p>{one.text}</p>
            </div>
            <Code code={GUIDE_CODE[one.id] ?? ""} />
          </li>
        ))}
      </ol>
    </div>
  );
}
