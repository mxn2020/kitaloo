import { ConnectAi } from "kitaloo/connect-ai";
import { SITE } from "../routes";
import { useSay } from "../words";

const ADDRESS = `${SITE}/mcp`;
export default function Assistant() {
  const say = useSay();
  return (
    <div className="stack assistant">
      <ConnectAi
        title={say("door.title")}
        lead={say("door.lead")}
        assistant={{
          address: ADDRESS,
          text: say("door.address"),
          clients: [
            {
              name: "Claude Code",
              text: <p>{say("door.claude.text")}</p>,
              code: `claude mcp add --transport http kitaloo ${ADDRESS}`,
            },
            { name: say("door.web"), text: <p>{say("door.web.text")}</p> },
            {
              name: say("door.file"),
              text: <p>{say("door.file.text")}</p>,
              code: JSON.stringify(
                { mcpServers: { kitaloo: { type: "http", url: ADDRESS } } },
                null,
                2,
              ),
            },
          ],
        }}
      />
      <section className="caption">
        <h2>{say("door.what")}</h2>
        <ul>
          <li>{say("door.search")}</li>
          <li>{say("door.get")}</li>
          <li>{say("door.make")}</li>
          <li>{say("door.check")}</li>
        </ul>
      </section>
      <section className="caption">
        <h2>{say("door.without")}</h2>
        <p>
          {say("door.without.text")}{" "}
          <a href="/llms.txt" target="_blank" rel="noreferrer">
            llms.txt
          </a>
        </p>
      </section>
    </div>
  );
}
