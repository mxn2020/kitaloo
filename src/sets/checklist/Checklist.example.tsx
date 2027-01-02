import { useState } from "react";
import { Checklist } from "kitaloo/checklist";

export default function Example() {
  const [done, setDone] = useState<readonly string[]>(["shop"]);
  const step = (id: string, title: string, text: string, doLabel: string) => ({
    id,
    title,
    text,
    doLabel,
    isDone: done.includes(id),
    onDo: () => setDone([...done, id]),
  });
  return (
    <Checklist
      level={3}
      onHide={() => setDone([])}
      steps={[
        step("shop", "Name your workshop", "It stands on every bill.", "Write the name"),
        step("bike", "Take in the first bike", "You see its state at a glance.", "Take one in"),
        step("bill", "Write a bill", "It is made from the work you noted.", "Write one"),
      ]}
    />
  );
}
