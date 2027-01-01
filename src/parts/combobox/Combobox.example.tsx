import { useState } from "react";
import { Combobox } from "kitaloo/combobox";

const first = [
  "Amsterdam",
  "Antwerp",
  "Cologne",
  "Gdańsk",
  "Hamburg",
  "Málaga",
  "Münster",
  "Zürich",
];

export default function Example() {
  const [cities, setCities] = useState(first);
  const [city, setCity] = useState<string | null>("Münster");
  return (
    <Combobox
      label="City"
      hint="Type “mal” to find Málaga, or a new name to add it"
      options={cities.map((one) => ({ value: one, label: one }))}
      value={city}
      onChange={setCity}
      onAdd={(name) => {
        setCities([...cities, name]);
        setCity(name);
      }}
    />
  );
}
