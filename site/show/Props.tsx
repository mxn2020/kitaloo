import { Badge } from "kitaloo/badge";
import type { PartDetails } from "../what";
import { Code } from "./Code";
import { Rich } from "./Rich";
import { useSay } from "../words";

/** Props, functions and pieces, read from the part's JSON. The sentences come from the source and are English. */
export function Props({ details }: { details: PartDetails }) {
  const say = useSay();
  return (
    <>
      {details.parts
        .filter((one) => one.props.length > 0)
        .map((one) => (
          <section key={one.name}>
            <h2>
              {say("part.props")} <code>{`<${one.name}>`}</code>
            </h2>
            <dl className="props" lang="en">
              {one.props.map((prop) => (
                <div key={prop.name}>
                  <dt>
                    <code>{prop.name}</code>
                    {prop.isRequired && <Badge look="line">{say("part.needed")}</Badge>}
                  </dt>
                  <dd>
                    <code>
                      {prop.type}
                      {prop.default && <> = {prop.default}</>}
                    </code>
                    {prop.what && (
                      <p>
                        <Rich text={prop.what} />
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {one.alsoTakes && <p>{say("part.also", { tag: one.alsoTakes })}</p>}
          </section>
        ))}
      {details.functions.length > 0 && (
        <section>
          <h2>{say("part.functions")}</h2>
          <dl className="props" lang="en">
            {details.functions.map((one) => (
              <div key={one.name}>
                <dt>
                  <code>{one.name}</code>
                </dt>
                <dd>
                  <code>{one.signature}</code>
                  {one.what && (
                    <p>
                      <Rich text={one.what} />
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {details.shapes && details.shapes.length > 0 && (
        <section>
          <h2>{say("part.shapes")}</h2>
          <p>{say("part.shapes.lead")}</p>
          <Code code={details.shapes.map((one) => one.text.replace(/^export /, "")).join("\n\n")} />
        </section>
      )}
      <section>
        <h2>{say("part.pieces")}</h2>
        <p>{say("part.pieces.lead")}</p>
        {details.pieces.length > 0 && (
          <p className="names">
            {details.pieces.map((one) => (
              <code key={one}>{one}</code>
            ))}
          </p>
        )}
        <p className="names">
          {details.names.map((one) => (
            <code key={one}>{`[data-k="${one}"]`}</code>
          ))}
        </p>
      </section>
    </>
  );
}
