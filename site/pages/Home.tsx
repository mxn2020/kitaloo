import { Button } from "kitaloo/button";
import { IconPaint } from "kitaloo/icon";
import { PageHead } from "kitaloo/page-head";
import { LookRow } from "../editor/LookRow";
import { looks } from "kitaloo/looks";
import { countOf } from "../parts";
import { Code } from "../show/Code";
import { LookFrame } from "../show/LookFrame";
import { Runner } from "../show/Runner";
import { WAYS } from "../show/snippets";
import { Workshop } from "../show/Workshop";
import { setEditing, setLook, useSite } from "../store";
import { useSay } from "../words";

export function Home() {
  const say = useSay();
  const { base, theme, mode } = useSite();
  return (
    <div className="home">
      <PageHead
        title={say("home.title")}
        lead={say("home.lead", {
          parts: countOf("parts"),
          sets: countOf("sets"),
          sections: countOf("sections"),
          screens: countOf("screens"),
        })}
        actions={
          <>
            <Button size="big" icon={<IconPaint />} onClick={() => setEditing(true)}>
              {say("tool.look")}
            </Button>
            <Button size="big" kind="main" href="/parts">
              {say("home.parts")}
            </Button>
          </>
        }
      />
      <div className="home-looks">
        <p>{say("home.try")}</p>
        <LookRow
          label={say("home.try")}
          value={theme === looks[base] ? base : null}
          onChange={setLook}
        />
      </div>
      <section>
        <Runner />
        <div className="caption">
          <h2>{say("home.sprue")}</h2>
          <p>{say("home.sprue.lead")}</p>
        </div>
      </section>
      <section>
        <div className="caption">
          <h2>{say("home.screen")}</h2>
          <p>
            {say("home.screen.lead")} <a href="/looks">{say("home.screen.all")}</a>
          </p>
        </div>
        <LookFrame theme={theme} mode={mode} height={820}>
          <Workshop />
        </LookFrame>
      </section>
      <section>
        <div className="caption">
          <h2>{say("home.ways")}</h2>
          <p>{say("home.ways.lead")}</p>
        </div>
        <ol className="ways">
          {(["theme", "values", "pieces", "bare"] as const).map((way) => (
            <li key={way}>
              <div>
                <h3>{say(`way.${way}`)}</h3>
                <p>{say(`way.${way}.text`)}</p>
              </div>
              <Code code={WAYS[way]} />
            </li>
          ))}
        </ol>
      </section>
      <section className="caption">
        <h2>{say("home.end")}</h2>
        <p>{say("home.end.text")}</p>
        <div className="row">
          <Button href="/guide">{say("home.end.guide")}</Button>
          <Button kind="quiet" as={<a href="/llms.txt" target="_blank" rel="noreferrer" />}>
            llms.txt
          </Button>
        </div>
      </section>
    </div>
  );
}
