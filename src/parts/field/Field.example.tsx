import { Field, FieldBox } from "kitaloo/field";

export default function Example() {
  return (
    <Field label="Length of the plank" hint="Between 40 and 240 cm" isOptional>
      <FieldBox after="cm">
        <input data-k="field-input" type="number" defaultValue={120} aria-label="Length in cm" />
      </FieldBox>
    </Field>
  );
}
