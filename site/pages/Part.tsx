import { type CSSProperties, Suspense, useEffect, useState } from "react";
import { Banner } from "kitaloo/banner";
import { Breadcrumb } from "kitaloo/breadcrumb";
import { Button } from "kitaloo/button";
import { EmptyState } from "kitaloo/empty-state";
import { type LookName, looks } from "kitaloo/looks";
import { PageCatcher } from "kitaloo/page-catcher";
import { PageHead } from "kitaloo/page-head";
import { Skeleton } from "kitaloo/skeleton";
import { TextField } from "kitaloo/text-field";
import { examples } from "../examples";
import { Code } from "../show/Code";
import { LookFrame } from "../show/LookFrame";
import { Rich } from "../show/Rich";
import { Props } from "../show/Props";
import { Seen } from "../show/Seen";
import { Try } from "../show/Try";
import { useSite } from "../store";
import { fetchDetails, type PartDetails, partInfos } from "../what";
import { useSay } from "../words";
import "./part.css";

/** These need a place of their own on every look: they cover or fill a whole screen. */
const FULL = new Set(["app-frame", "sign-in"]);
/** Small parts that only show what they are for where there is room. */
const WIDE = new Set(["beside", "figures"]);

function useDetails(name: string) {
  const [details, setDetails] = useState<PartDetails | null>(null);
  const [isLost, setIsLost] = useState(false);
  useEffect(() => {
    const stop = new AbortController();
    fetchDetails(name, stop.signal)
      .then(setDetails)
      .catch(() => {
        if (!stop.signal.aborted) setIsLost(true);
      });
    return () => stop.abort();
  }, [name]);
  return { details, isLost };
}
export default function Part({ name }: { name: string }) {
  const say = useSay();
  const { language } = useSite();
  const info = partInfos.find((one) => one.name === name);
  const { details, isLost } = useDetails(name);
  const [values, setValues] = useState<Readonly<Record<string, string>>>({});
  const Example = examples[name];
  if (!info || !Example)
    return (
      <EmptyState
        title={say("gone.title")}
        action={
          <Button kind="main" href="/parts">
            {say("gone.do")}
          </Button>
        }
      >
        {say("gone.text")}
      </EmptyState>
    );
  const number = (value: number) => value.toLocaleString(language, { maximumFractionDigits: 1 });
  const example = (
    <PageCatcher>
      <Suspense fallback={<Skeleton lines={2} />}>
        <Example />
      </Suspense>
    </PageCatcher>
  );
  const isSmall = info.level === "parts" && !WIDE.has(name);
  const isFull = FULL.has(name);
  return (
    <div className="stack part">
      <PageHead
        look="plain"
        above={
          <Breadcrumb
            places={[{ label: say("nav.parts"), href: "/parts" }, { label: info.title }]}
          />
        }
        title={info.title}
        lead={
          <span lang="en">
            <Rich text={info.what} />
          </span>
        }
      />
      <Try
        stage={{
          className: "stage",
          isFull,
          level: info.level,
          style: { "--k-app-frame-height": "26rem", ...values } as CSSProperties,
        }}
      >
        {example}
      </Try>
      <p className="part-facts">
        {say("part.weight", { js: number(info.size.js), css: number(info.size.css) })}
        {details && details.uses.length > 0 && (
          <>
            {" · "}
            {say("part.uses")}{" "}
            {details.uses.map((one, i) => (
              <span key={one}>
                {i > 0 && ", "}
                <a href={`/parts/${one}`}>{one}</a>
              </span>
            ))}
          </>
        )}
      </p>
      <section>
        <h2>{say("part.looks")}</h2>
        <div className="in-looks" data-level={info.level}>
          {(Object.keys(looks) as LookName[]).map((one) => (
            <figure key={one}>
              <figcaption>{looks[one].name}</figcaption>
              <Seen height="12rem">
                <LookFrame
                  theme={looks[one]}
                  isPicture
                  width={isSmall ? 460 : 900}
                  height={isSmall ? 300 : 620}
                >
                  <div className={isFull ? undefined : "look-pad"}>{example}</div>
                </LookFrame>
              </Seen>
            </figure>
          ))}
        </div>
      </section>
      {isLost && <Banner kind="bad">/parts/{name}.json</Banner>}
      {details && (
        <>
          <section>
            <h2>{say("part.code")}</h2>
            <Code code={details.example} label={`kitaloo/${name}`} />
          </section>
          <section>
            <h2>{say("part.values")}</h2>
            {details.variables.length ? (
              <>
                <p>{say("part.values.lead")}</p>
                <div className="values">
                  {details.variables.map((one) => (
                    <TextField
                      key={one.name}
                      label={one.name}
                      placeholder={one.fallback}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      value={values[one.name] ?? ""}
                      onChange={(value) => {
                        const { [one.name]: _old, ...rest } = values;
                        setValues(value ? { ...rest, [one.name]: value } : rest);
                      }}
                    />
                  ))}
                </div>
              </>
            ) : (
              <p>{say("part.values.none")}</p>
            )}
          </section>
          <Props details={details} />
        </>
      )}
      {!details && !isLost && <Skeleton lines={6} />}
    </div>
  );
}
