import { Switch } from "kitaloo/switch";

export default function Example() {
  return (
    <div style={{ width: "100%" }}>
      <Switch label="Quiet at night" hint="No sound between 22 and 7" start isAtEnd />
      <Switch label="Share my calendar" isAtEnd />
    </div>
  );
}
