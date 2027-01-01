import { useState } from "react";
import { NumberField } from "kitaloo/number-field";

export default function Example() {
  const [price, setPrice] = useState<number | null>(1250.5);
  return (
    <>
      <NumberField label="Seats" min={1} max={40} start={12} />
      <NumberField
        label="Price"
        value={price}
        onChange={setPrice}
        step={0.5}
        format={{ style: "currency", currency: "EUR" }}
      />
    </>
  );
}
