import { Form, useForm } from "kitaloo/form";
import { NumberField } from "kitaloo/number-field";
import { areRowsWrong, RowsField } from "kitaloo/rows-field";
import { TextField } from "kitaloo/text-field";
import { toast } from "kitaloo/toast";

interface Part {
  part: string;
  amount: number | null;
  price: number | null;
}
const euro = { style: "currency", currency: "EUR" } as const;
const checkPart = (one: Part) => ({
  part: !one.part.trim() && "Which part?",
  amount: !one.amount && "How many?",
});

export default function Example() {
  const form = useForm<{ parts: readonly Part[] }>({
    start: {
      parts: [
        { part: "Chain", amount: 1, price: 39 },
        { part: "Brake pads", amount: 2, price: 12.5 },
      ],
    },
    check: (v) => ({
      parts: !v.parts.length
        ? "At least one part, please"
        : areRowsWrong(v.parts, checkPart) && "One of the parts is not complete",
    }),
    onSave: (v) => void toast(`${v.parts.length} parts ordered`),
  });
  return (
    <Form form={form} saveLabel="Order parts">
      <RowsField
        label="Parts for the city bike"
        addLabel="Add a part"
        widths="3fr 2fr 2fr"
        fresh={() => ({ part: "", amount: 1, price: null })}
        nameOf={(one) => one.part}
        check={checkPart}
        {...form.bind("parts")}
      >
        {(bind) => (
          <>
            <TextField label="Part" {...bind("part")} />
            <NumberField label="Amount" min={1} {...bind("amount")} />
            <NumberField label="Price" min={0} format={euro} {...bind("price")} />
          </>
        )}
      </RowsField>
    </Form>
  );
}
