import { Slider } from "kitaloo/slider";

export default function Example() {
  return (
    <>
      <Slider
        label="Tyre pressure"
        min={2}
        max={8}
        step={0.1}
        start={4.5}
        say={(v) => `${v} bar`}
      />
      <Slider
        label="Price"
        min={0}
        max={500}
        step={10}
        start={[80, 240] as const}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
    </>
  );
}
