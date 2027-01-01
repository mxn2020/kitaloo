import { useState } from "react";
import { Select } from "kitaloo/select";

const ways = [
  { value: "pick", label: "Pick it up yourself", hint: "From 4 pm on" },
  { value: "bike", label: "By cargo bike", hint: "Within the city, € 6" },
  { value: "post", label: "By parcel", hint: "2 to 3 days, € 9" },
  { value: "boat", label: "By boat", isDisabled: true },
];

export default function Example() {
  const [way, setWay] = useState<string | null>(null);
  return <Select label="How do you get it?" options={ways} value={way} onChange={setWay} />;
}
