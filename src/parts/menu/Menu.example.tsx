import { useState } from "react";
import { Button } from "kitaloo/button";
import { IconChevronDown, IconCopy, IconPencil, IconTrash } from "kitaloo/icon";
import { Menu } from "kitaloo/menu";

export default function Example() {
  const [isPinned, setIsPinned] = useState(true);
  return (
    <Menu
      trigger={<Button after={<IconChevronDown />}>Project</Button>}
      items={[
        { label: "Rename", icon: <IconPencil />, keys: "mod+e" },
        { label: "Make a copy", icon: <IconCopy /> },
        { label: "Keep at the top", isOn: isPinned, onChoose: () => setIsPinned(!isPinned) },
        {
          label: "Move to",
          items: [{ label: "Workshop" }, { label: "Shop" }, { label: "Archive" }],
        },
        "line",
        { label: "Delete", icon: <IconTrash />, kind: "danger" },
      ]}
    />
  );
}
