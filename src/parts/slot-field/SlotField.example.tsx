import { useState } from "react";
import { SlotField } from "kitaloo/slot-field";

const taken = ["10:00", "11:30", "14:00"];
const times = "09:00 09:30 10:00 10:30 11:00 11:30 13:30 14:00 14:30 15:00".split(" ");

export default function Example() {
  const [time, setTime] = useState<string | null>("10:30");
  return (
    <SlotField
      label="When do you bring the bike?"
      options={times.map((one) => ({ value: one, label: one, isDisabled: taken.includes(one) }))}
      value={time}
      onChange={setTime}
    />
  );
}
