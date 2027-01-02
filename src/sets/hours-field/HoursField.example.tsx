import { useState } from "react";
import { type Hours, HoursField } from "kitaloo/hours-field";

export default function Example() {
  const [hours, setHours] = useState<Hours>({
    2: [["09:00", "18:00"]],
    3: [
      ["09:00", "12:30"],
      ["13:30", "18:00"],
    ],
    4: [["11:00", "20:00"]],
  });
  return <HoursField label="When the workshop is open" value={hours} onChange={setHours} />;
}
