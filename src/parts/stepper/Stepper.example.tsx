import { useState } from "react";
import { Stepper } from "kitaloo/stepper";

export default function Example() {
  const [guests, setGuests] = useState(2);
  return (
    <div style={{ width: "100%", display: "grid", gap: "0.75rem" }}>
      <Stepper label="Guests" min={1} max={12} value={guests} onChange={setGuests} />
      <Stepper label="Children" hint="Up to 12 years" max={6} />
    </div>
  );
}
