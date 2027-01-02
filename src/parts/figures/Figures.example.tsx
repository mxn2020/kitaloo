import { Figures } from "kitaloo/figures";

const euro = { style: "currency", currency: "EUR" } as const;

export default function Example() {
  return (
    <Figures
      label="The workshop today"
      items={[
        {
          label: "Takings",
          value: 1284.5,
          format: euro,
          change: 0.12,
          than: "than last week",
          course: [820, 940, 760, 1010, 980, 1150, 1284.5],
        },
        {
          label: "Waiting bikes",
          value: 15,
          change: -0.2,
          than: "than last week",
          isLessBetter: true,
          course: [22, 21, 24, 19, 18, 19, 15],
        },
        {
          label: "Average bill",
          value: 64.2,
          format: euro,
          change: -0.034,
          than: "than last week",
          course: [71, 69, 66, 70, 68, 66, 64.2],
        },
      ]}
    />
  );
}
