import { useState } from "react";
import { DateField, DateRangeField, type DayRange } from "kitaloo/date-field";

export default function Example() {
  const [day, setDay] = useState<string | null>("2027-03-09");
  const [range, setRange] = useState<DayRange>(["2027-07-12", "2027-07-26"]);
  return (
    <>
      <DateField label="Bring it on" value={day} onChange={setDay} hint="Type it or pick it" />
      <DateRangeField label="Holiday" value={range} onChange={setRange} />
    </>
  );
}
