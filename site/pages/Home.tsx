import { lazy, Suspense } from "react";
import { Button } from "kitaloo/button";
import { IconPaint } from "kitaloo/icon";
import { PageHead } from "kitaloo/page-head";
import { LookRow } from "../editor/LookRow";
import { looks } from "kitaloo/looks";
import { countOf } from "../parts";
import { Code } from "../show/Code";
import { LookFrame } from "../show/LookFrame";
import { WAYS } from "../show/snippets";
import { setEditing, setLook, useSite } from "../store";
import { useSay } from "../words";

// Both bring half the kit along; the head of the page need not wait for that.
const Runner = lazy(() => import("../show/Runner").then((one) => ({ default: one.Runner })));
const Workshop = lazy(() => import("../show/Workshop").then((one) => ({ default: one.Workshop })));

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
        <Suspense fallback={<div className="runner" style={{ height: "39rem" }} />}>
          <Runner />
        </Suspense>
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
          <Suspense>
            <Workshop />
          </Suspense>
        </LookFrame>
      </section>
      <section className="caption">
        <h2>{say("example.title")}</h2>
        <p>{say("example.lead")}</p>
        <Button href="/example">{say("example.open")}</Button>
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
