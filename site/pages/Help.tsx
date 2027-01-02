import { Answers } from "kitaloo/answers";
import { Link } from "kitaloo/link";
import { PageHead } from "kitaloo/page-head";
import { REPO } from "../routes";
import { useSite } from "../store";
import { HELP } from "../words/help";

export default function Help() {
  const { title, lead, otherwise, ask, items } = HELP[useSite().language];
  const person = (
    <>
      {otherwise}{" "}
      <Link href={`${REPO}/issues/new`} target="_blank">
        {ask}
      </Link>
    </>
  );
  return (
    <div className="stack">
      <PageHead title={title} lead={lead} />
      <Answers items={items} otherwise={person} />
      <p>{person}</p>
    </div>
  );
}
