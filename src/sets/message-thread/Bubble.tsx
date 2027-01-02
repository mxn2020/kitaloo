import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { sayWhen, stampOf } from "../../core/say";
import { Avatar } from "../../parts/avatar/Avatar";
import { Button } from "../../parts/button/Button";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";
import type { Message } from "./MessageThread";

interface BubbleProps {
  message: Message;
  /** Belongs to the one before it: no name, no face. */
  isNext: boolean;
  day?: ReactNode;
  isFirstUnread: boolean;
  onAgain?: (message: Message) => void;
  onReact?: (message: Message, sign: string) => void;
  pieces?: Pieces<"root" | "message" | "bubble">;
}
/** One message with its day, its name and what became of it. */
export function Bubble(props: BubbleProps) {
  const { message, isNext, day, isFirstUnread, onAgain, onReact, pieces } = props;
  const say = useWords(enWork);
  const { language } = useKit();
  const { author, isMine, state, reactions } = message;
  return (
    <>
      {day && <p data-k="thread-day">{day}</p>}
      {isFirstUnread && <p data-k="thread-unread">{say("thread.unread")}</p>}
      <Bit
        as="article"
        k="message"
        data-mine={isMine || undefined}
        data-next={isNext || undefined}
        data-state={state}
        aria-label={isMine ? say("thread.you") : author.name}
        piece={pieces?.message}
      >
        {!isMine && !isNext && <Avatar name={author.name} src={author.src} size="2rem" isQuiet />}
        <div data-k="message-body">
          {!isNext && (
            <p data-k="message-head">
              {!isMine && <b>{author.name}</b>}
              <time dateTime={stampOf(message.at)}>
                {sayWhen(message.at, language, { timeStyle: "short" })}
              </time>
            </p>
          )}
          <Bit k="message-bubble" dir="auto" piece={pieces?.bubble}>
            {message.text}
            {message.isEdited && <small> ({say("thread.edited")})</small>}
          </Bit>
          {message.after}
          {reactions && reactions.length > 0 && (
            <div data-k="message-reactions">
              {reactions.map((one) => (
                <button
                  key={one.sign}
                  type="button"
                  data-k="reaction"
                  aria-pressed={Boolean(one.isMine)}
                  aria-label={say("thread.reaction", { sign: one.sign, n: one.count })}
                  disabled={!onReact}
                  onClick={() => onReact?.(message, one.sign)}
                >
                  {one.sign} {one.count.toLocaleString(language)}
                </button>
              ))}
            </div>
          )}
          {state && (
            <p data-k="message-state" role={state === "failed" ? "alert" : undefined}>
              {say(`thread.${state}`)}
              {state === "failed" && onAgain && (
                <Button size="small" kind="quiet" onClick={() => onAgain(message)}>
                  {say("thread.again")}
                </Button>
              )}
            </p>
          )}
        </div>
      </Bit>
    </>
  );
}
