import { useState } from "react";
import { DateField } from "kitaloo/date-field";
import { RadioGroup } from "kitaloo/radio-group";
import { TextField } from "kitaloo/text-field";
import { toast } from "kitaloo/toast";
import { Wizard } from "kitaloo/wizard";

export default function Example() {
  const [what, setWhat] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [name, setName] = useState("");
  return (
    <Wizard
      doneLabel="Book the bench"
      onDone={() => void toast("Booked", { kind: "good" })}
      steps={[
        {
          id: "what",
          title: "What does your bike need?",
          short: "Work",
          check: () => (what ? undefined : "Choose one; we can change it later."),
          content: (
            <RadioGroup
              label="Work"
              isLabelHidden
              kind="cards"
              value={what}
              onChange={setWhat}
              options={[
                { value: "check", label: "A check", hint: "About an hour" },
                { value: "repair", label: "A repair", hint: "We look first, then call" },
              ]}
            />
          ),
        },
        {
          id: "when",
          title: "When do you bring it?",
          short: "Day",
          canSkip: true,
          content: <DateField label="Day" value={day} onChange={setDay} />,
        },
        {
          id: "who",
          title: "Who are you?",
          short: "You",
          check: () => (name.trim() ? undefined : "We need a name for the label."),
          content: <TextField label="Name" autoComplete="name" value={name} onChange={setName} />,
        },
      ]}
    />
  );
}
