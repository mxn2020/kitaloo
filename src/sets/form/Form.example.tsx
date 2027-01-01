import { Form, useForm } from "kitaloo/form";
import { Select } from "kitaloo/select";
import { TextField } from "kitaloo/text-field";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function Example() {
  const form = useForm({
    start: { name: "", mail: "", bike: "city" },
    draft: "example-form",
    check: (v) => ({
      name: !v.name.trim() && "How shall we call you?",
      mail: !/^\S+@\S+\.\S+$/.test(v.mail) && "Write the whole address, like name@example.com",
    }),
    onSave: async (v) => {
      await wait(700);
      return { mail: v.mail.startsWith("taken") && "Somebody uses this address already" };
    },
  });
  return (
    <Form form={form} saveLabel="Book a bench" columns={2}>
      <TextField label="Name" autoComplete="name" {...form.bind("name")} />
      <TextField label="Mail" type="email" autoComplete="email" {...form.bind("mail")} />
      <Select
        label="Kind of bike"
        options={[
          { value: "city", label: "City bike" },
          { value: "cargo", label: "Cargo bike" },
          { value: "race", label: "Race bike" },
        ]}
        {...form.bind("bike")}
      />
    </Form>
  );
}
