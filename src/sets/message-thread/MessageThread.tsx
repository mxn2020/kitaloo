import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { sayDayOf, stampOf } from "../../core/say";
import { Button } from "../../parts/button/Button";
import { IconArrowDown } from "../../parts/icon/icons";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";
import { Bubble } from "./Bubble";

export interface Reaction {
  /** An emoji or a short word. */
  sign: string;
  count: number;
  isMine?: boolean;
}
export interface Message {
  id: string;
  author: { name: string; src?: string };
  at: Date;
  text: ReactNode;
  isMine?: boolean;
  isEdited?: boolean;
  /** Left out, it has arrived. */
  state?: "sending" | "failed";
  /** Files, pictures, a link card: under the text. */
  after?: ReactNode;
  reactions?: readonly Reaction[];
}
export interface MessageThreadProps {
  /** The oldest first. */
  messages: readonly Message[];
  /** What is talked about, for screen readers. */
  label?: string;
  /** The first message this person has not read; a line stands above it. */
  unreadFrom?: string;
  /** Names of people who are writing now. */
  writing?: readonly string[];
  /** There is more: a button at the top asks for it. */
  onOlder?: () => unknown;
  /** Send a failed one again. */
  onAgain?: (message: Message) => void;
  onReact?: (message: Message, sign: string) => void;
  /** When nothing was written yet. */
  empty?: ReactNode;
  className?: string;
  pieces?: Pieces<"root" | "message" | "bubble">;
}
/** From the same person within so many minutes: no second name and face. */
const TOGETHER = 5 * 60_000;
const NEAR = 48;

/**
 * A conversation that stays with the newest message, unless somebody reads further up: then a button says how many
 * have come. Put a `Composer` under it.
 *
 * @example
 * <MessageThread messages={messages} onAgain={send} />
 */
export function MessageThread(props: MessageThreadProps) {
  const { messages, label, unreadFrom, writing = [], onOlder, empty, className, pieces } = props;
  const say = useWords(enWork);
  const { language } = useKit();
  const box = useRef<HTMLDivElement>(null);
  const isAtEnd = useRef(true);
  const [seen, setSeen] = useState(messages.at(-1)?.id);
  const [isAway, setIsAway] = useState(false);
  const last = messages.at(-1);
  const toEnd = useCallback(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, []);
  // Something of one's own always comes into sight; something of others only when one is at the end anyway.
  const isMine = last?.isMine;
  const lastId = last?.id;
  useEffect(() => {
    if (!isAtEnd.current && !isMine) return;
    toEnd();
    setSeen(lastId);
  }, [lastId, isMine, toEnd]);
  // Pictures and long words arrive later and push the end away.
  useEffect(() => {
    const inside = box.current?.firstElementChild;
    if (!inside) return;
    const watch = new ResizeObserver(() => {
      if (isAtEnd.current) toEnd();
    });
    watch.observe(inside);
    return () => watch.disconnect();
  }, [toEnd]);
  const scroll = () => {
    const at = box.current;
    if (!at) return;
    isAtEnd.current = at.scrollHeight - at.scrollTop - at.clientHeight < NEAR;
    setIsAway(!isAtEnd.current);
    if (isAtEnd.current) setSeen(lastId);
  };
  const from = messages.findIndex((one) => one.id === seen);
  const news = from < 0 ? 0 : messages.slice(from + 1).filter((one) => !one.isMine).length;
  return (
    <Bit k="thread" className={className} piece={pieces?.root}>
      <div
        data-k="thread-scroll"
        ref={box}
        onScroll={scroll}
        role="log"
        aria-label={label ?? say("thread.label")}
        tabIndex={0}
      >
        <div data-k="thread-list">
          {onOlder && (
            <Button size="small" kind="quiet" onClick={() => void onOlder()}>
              {say("thread.older")}
            </Button>
          )}
          {!messages.length && <div data-k="thread-empty">{empty ?? say("thread.empty")}</div>}
          {messages.map((one, i) => {
            const before = messages[i - 1];
            const isNewDay = before?.at.toDateString() !== one.at.toDateString();
            const isNext =
              !isNewDay &&
              one.id !== unreadFrom &&
              before?.author.name === one.author.name &&
              before.isMine === one.isMine &&
              one.at.getTime() - before.at.getTime() < TOGETHER;
            return (
              <Bubble
                key={one.id}
                message={one}
                isNext={isNext}
                day={isNewDay && stampOf(one.at) ? sayDayOf(one.at, language) : undefined}
                isFirstUnread={one.id === unreadFrom}
                onAgain={props.onAgain}
                onReact={props.onReact}
                pieces={pieces}
              />
            );
          })}
          <p data-k="thread-writing" aria-live="polite">
            {writing.length > 0 &&
              say("thread.writes", {
                n: writing.length,
                names: new Intl.ListFormat(language).format(writing),
              })}
          </p>
        </div>
      </div>
      {isAway && (
        <div data-k="thread-down">
          <Button
            size="small"
            kind={news ? "main" : "plain"}
            icon={<IconArrowDown />}
            onClick={() => {
              isAtEnd.current = true;
              toEnd();
              setSeen(lastId);
              box.current?.focus({ preventScroll: true });
            }}
          >
            {news ? say("thread.news", { n: news }) : say("thread.down")}
          </Button>
        </div>
      )}
    </Bit>
  );
}
