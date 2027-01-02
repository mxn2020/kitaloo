import { Badge } from "kitaloo/badge";
import { Facts } from "kitaloo/facts";
import { Stack } from "kitaloo/stack";

export default function Example() {
  return (
    <Stack gap="xl" style={{ width: "min(100%, 30rem)" }}>
      <Facts
        items={[
          { label: "New chain", value: "€39.00" },
          { label: "Work, 40 minutes", value: "€32.00" },
          { label: "Total", value: "€71.00", hint: "with 19 % VAT", isTotal: true },
        ]}
      />
      <Facts
        kind="columns"
        items={[
          { label: "Customer", value: "Karl Drais" },
          { label: "Bike", value: "City bike, 28 inches, with a basket in front" },
          { label: "State", value: <Badge kind="good">Ready</Badge> },
        ]}
      />
    </Stack>
  );
}
