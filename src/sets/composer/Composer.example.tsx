import { useState } from "react";
import { Avatar } from "kitaloo/avatar";
import { Composer } from "kitaloo/composer";

const crew = [
  { value: "ada", label: "Ada Lovelace", hint: "Bench 2" },
  { value: "karl", label: "Karl Drais", hint: "Front desk" },
].map((one) => ({ ...one, icon: <Avatar name={one.label} size="1.75rem" isQuiet /> }));

export default function Example() {
  const [sent, setSent] = useState<readonly string[]>([
    "The hub for 2043 is here. @ada can you take it?",
  ]);
  return (
    <div style={{ width: "100%", display: "grid", gap: "1rem" }}>
      {sent.map((text, i) => (
        <p key={i} style={{ margin: 0 }}>
          {text}
        </p>
      ))}
      <Composer
        label="Write to the workshop"
        people={crew}
        commands={[
          { value: "clear", label: "clear", hint: "Empties the list", onChoose: () => setSent([]) },
        ]}
        canAddFiles
        draft="example"
        onSend={({ text, files }) =>
          setSent([...sent, [text, ...files.map((one) => one.name)].filter(Boolean).join(" · ")])
        }
      />
    </div>
  );
}
