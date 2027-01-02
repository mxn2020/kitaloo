import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { CopyButton } from "../../parts/copy-button/CopyButton";
import { Tabs } from "../../parts/tabs/Tabs";
import { TextField } from "../../parts/text-field/TextField";
import { Accordion } from "../../parts/accordion/Accordion";
import { PageHead } from "../../sections/page-head/PageHead";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";
import { KeyForm } from "./KeyForm";

export interface AiProvider {
  id: string;
  name: string;
  /** How its keys begin: shown in the empty field. */
  sample?: string;
  /** The page where people make one. */
  keyHref?: string;
}
export interface SavedKey {
  providerId: string;
  /** The last four signs; the app never gives back more. */
  end: string;
}
/** What the app does. A key goes to the server once and never comes back. */
export interface ConnectAiAdapter {
  /** Throw an `Error` with a sentence when the key does not work; the sentence is shown. */
  saveKey?: (providerId: string, key: string) => Promise<unknown>;
  removeKey?: (providerId: string) => Promise<unknown>;
}
export interface AssistantDoor {
  /** The address of the MCP server. */
  address: string;
  /** The sentence above the address. Default: it works here with the rights of the person. */
  text?: ReactNode;
  /** How to add it in each program; `code` gets a button to copy. */
  clients?: readonly { name: string; text?: ReactNode; code?: string }[];
}
export type AiWay = "built" | "own" | "assistant";
export interface ConnectAiProps {
  /** What the AI of the app itself does and costs. Left out, there is none. */
  builtIn?: ReactNode;
  providers?: readonly AiProvider[];
  keys?: readonly SavedKey[];
  assistant?: AssistantDoor;
  adapter?: ConnectAiAdapter;
  title?: ReactNode;
  lead?: ReactNode;
  start?: AiWay;
  className?: string;
  pieces?: Pieces<"root">;
}
/**
 * Three ways to an AI on one page: the one built in, a key of one's own, or one's own assistant that comes in through
 * MCP. What the app does not offer is not shown.
 *
 * @example
 * <ConnectAi assistant={{ address: "https://harbour.example/mcp" }} providers={providers} keys={keys} adapter={adapter} />
 */
export function ConnectAi(props: ConnectAiProps) {
  const { builtIn, providers = [], keys = [], assistant, adapter = {}, title, lead } = props;
  const say = useWords(enSite);
  const ways = [
    builtIn
      ? { value: "built", label: say("ai.built"), content: <div data-k="ai-way">{builtIn}</div> }
      : null,
    providers.length
      ? {
          value: "own",
          label: say("ai.own"),
          count: keys.length || undefined,
          content: (
            <div data-k="ai-way">
              <KeyForm {...{ providers, keys, adapter }} />
            </div>
          ),
        }
      : null,
    assistant
      ? {
          value: "assistant",
          label: say("ai.assistant"),
          content: (
            <div data-k="ai-way">
              <p>{assistant.text ?? say("ai.address.lead")}</p>
              <TextField
                label={say("ai.address")}
                readOnly
                dir="ltr"
                value={assistant.address}
                onFocus={(event) => event.currentTarget.select()}
                after={<CopyButton text={assistant.address} isIconOnly kind="quiet" look="solid" />}
              />
              {assistant.clients && assistant.clients.length > 0 && (
                <section data-k="ai-clients">
                  <h2 style={fit(say("ai.clients"))}>{say("ai.clients")}</h2>
                  <Accordion
                    items={assistant.clients.map((one) => ({
                      value: one.name,
                      title: one.name,
                      content: (
                        <>
                          {one.text}
                          {one.code && (
                            <div data-k="ai-code">
                              <pre dir="ltr" tabIndex={0}>
                                <code>{one.code}</code>
                              </pre>
                              <CopyButton text={one.code} />
                            </div>
                          )}
                        </>
                      ),
                    }))}
                  />
                </section>
              )}
            </div>
          ),
        }
      : null,
  ].filter((one) => one !== null);
  return (
    <Bit k="connect-ai" className={props.className} piece={props.pieces?.root}>
      <PageHead
        title={title ?? say("ai.title")}
        lead={lead ?? (ways.length > 1 ? say("ai.lead") : undefined)}
      />
      {ways.length > 1 ? (
        <Tabs label={say("ai.ways")} tabs={ways} start={props.start ?? ways[0]?.value} />
      ) : (
        ways[0]?.content
      )}
    </Bit>
  );
}
