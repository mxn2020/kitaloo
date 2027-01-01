import { useState } from "react";
import { RadioGroup } from "kitaloo/radio-group";

const speeds = [
  { value: "calm", label: "No hurry", hint: "Ready within a week" },
  { value: "quick", label: "By tomorrow", hint: "€ 15 on top" },
  { value: "now", label: "I wait here", hint: "€ 30 on top, when a bench is free" },
] as const;

export default function Example() {
  const [speed, setSpeed] = useState<"calm" | "quick" | "now">("calm");
  return (
    <RadioGroup
      label="How urgent is it?"
      kind="cards"
      options={speeds}
      value={speed}
      onChange={setSpeed}
    />
  );
}
