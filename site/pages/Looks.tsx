import { Button } from "kitaloo/button";
import { IconCheck } from "kitaloo/icon";
import { type LookName, looks } from "kitaloo/looks";
import { PageHead } from "kitaloo/page-head";
import { LookFrame } from "../show/LookFrame";
import { Seen } from "../show/Seen";
import { Workshop } from "../show/Workshop";
import { setLook, useSite } from "../store";
import { useSay } from "../words";

export default function Looks() {
  const say = useSay();
  const { theme } = useSite();
  return (
    <div className="stack">
      <PageHead title={say("looks.title")} lead={say("looks.lead")} />
      <div className="wall">
        {(Object.keys(looks) as LookName[]).map((name) => (
          <section key={name}>
            <Seen height="24rem">
              <LookFrame theme={looks[name]} isPicture>
                <Workshop />
              </LookFrame>
            </Seen>
            <div className="wall-foot">
              <h2>{looks[name].name}</h2>
              <Button size="small" kind="quiet" href={`/looks/${name}`}>
                {say("looks.open")}
              </Button>
              {theme === looks[name] ? (
                <span className="wall-here">
                  <IconCheck /> {say("looks.here")}
                </span>
              ) : (
                <Button size="small" onClick={() => setLook(name)}>
                  {say("looks.take")}
                </Button>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
