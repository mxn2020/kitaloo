import { Checkbox } from "kitaloo/checkbox";

export default function Example() {
  return (
    <div>
      <Checkbox label="Send the invoice by mail" start />
      <Checkbox label="Keep the old parts" hint="Otherwise we recycle them" />
      <Checkbox label="All brakes" isPartly />
      <Checkbox label="Weekend service" isDisabled />
    </div>
  );
}
