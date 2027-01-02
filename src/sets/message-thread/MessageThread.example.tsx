import { useState } from "react";
import { Button } from "kitaloo/button";
import { type Message, MessageThread } from "kitaloo/message-thread";

const karl = { name: "Karl Drais" };
const at = (time: string) => new Date(`2027-03-02T${time}:00`);
const START: readonly Message[] = [
  { id: "1", author: karl, at: at("09:12"), text: "Good morning. Is my bike ready?" },
  {
    id: "2",
    author: { name: "You" },
    isMine: true,
    at: at("09:20"),
    text: "Nearly. The hub arrives at noon.",
    reactions: [{ sign: "👍", count: 1 }],
  },
  { id: "3", author: karl, at: at("12:31"), text: "And now?" },
  { id: "4", author: karl, at: at("12:32"), text: "I could come at five." },
];
export default function Example() {
  const [messages, setMessages] = useState(START);
  const add = (isMine: boolean) =>
    setMessages((old) => [
      ...old,
      {
        id: String(old.length + 1),
        author: isMine ? { name: "You" } : karl,
        isMine,
        at: new Date(),
        text: isMine ? "Five is fine, it is ready." : "Thank you",
      },
    ]);
  return (
    <div style={{ width: "100%" }}>
      <MessageThread
        label="Talk with Karl"
        messages={messages}
        unreadFrom="3"
        onReact={(message, sign) =>
          setMessages((old) =>
            old.map((one) =>
              one.id !== message.id
                ? one
                : {
                    ...one,
                    reactions: one.reactions?.map((mark) =>
                      mark.sign !== sign
                        ? mark
                        : {
                            ...mark,
                            isMine: !mark.isMine,
                            count: mark.count + (mark.isMine ? -1 : 1),
                          },
                    ),
                  },
            ),
          )
        }
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <Button onClick={() => add(true)}>Answer</Button>
        <Button kind="quiet" onClick={() => add(false)}>
          Karl writes
        </Button>
      </div>
    </div>
  );
}
