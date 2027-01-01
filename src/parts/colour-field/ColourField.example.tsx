import { ColourField } from "kitaloo/colour-field";

export default function Example() {
  return (
    <ColourField
      label="Colour of the frame"
      start="#0b5468"
      swatches={["#0b5468", "#c22f3d", "#f4b61a", "#1b7a4b", "#17212b"]}
    />
  );
}
