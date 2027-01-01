import { Card } from "kitaloo/card";
import { ContextMenu } from "kitaloo/context-menu";

export default function Example() {
  return (
    <ContextMenu
      items={[
        { label: "Open" },
        { label: "Open in a new tab" },
        "line",
        { label: "Delete", kind: "danger" },
      ]}
    >
      <Card title="Repair 2041">Press the right button here, or hold a finger on it.</Card>
    </ContextMenu>
  );
}
