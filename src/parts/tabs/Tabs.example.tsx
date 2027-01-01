import { Tabs } from "kitaloo/tabs";

export default function Example() {
  return (
    <Tabs
      label="Repair"
      tabs={[
        { value: "work", label: "Work", content: "New chain, both brakes, back light." },
        { value: "parts", label: "Parts", count: 3, content: "Chain, brake pads, bulb." },
        { value: "log", label: "History", content: "Brought in on Monday by Karl." },
      ]}
    />
  );
}
