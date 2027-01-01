import { IconMail } from "kitaloo/icon";
import { TextField } from "kitaloo/text-field";

export default function Example() {
  return (
    <>
      <TextField label="Company" autoComplete="organization" start="Bakery Van Dijk" />
      <TextField
        label="Mail for invoices"
        type="email"
        before={<IconMail />}
        start="office@example"
        error="The end is missing, for instance .com"
      />
    </>
  );
}
