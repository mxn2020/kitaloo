import { useState } from "react";
import { Button } from "kitaloo/button";
import { CommandPalette } from "kitaloo/command-palette";
import { IconCalendar, IconPlus, IconSettings, IconUser } from "kitaloo/icon";
import { Kbd } from "kitaloo/kbd";
import { toast } from "kitaloo/toast";

export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const say = (text: string) => () => toast(text);
  return (
    <>
      <Button after={<Kbd keys="mod+j" />} onClick={() => setIsOpen(true)}>
        What do you want to do?
      </Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        openKeys="mod+j"
        rememberAs="example"
        commands={[
          {
            id: "new",
            group: "Repairs",
            label: "Take in a bike",
            icon: <IconPlus />,
            onChoose: say("A new repair"),
          },
          {
            id: "day",
            group: "Repairs",
            label: "Plan of today",
            icon: <IconCalendar />,
            onChoose: say("Today"),
          },
          {
            id: "who",
            group: "People",
            label: "Find a customer",
            hint: "person phone",
            icon: <IconUser />,
            onChoose: say("Customers"),
          },
          {
            id: "set",
            group: "Workshop",
            label: "Opening hours",
            hint: "settings time",
            icon: <IconSettings />,
            onChoose: say("Hours"),
          },
        ]}
      />
    </>
  );
}
