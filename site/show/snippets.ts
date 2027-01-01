/** The four ways, as short as they are. */
export const WAYS = {
  theme: `const mine: Theme = {
  name: "Mine",
  colour: { accent: "#0b5468", ground: "#f1f6f6" },
  shape: { corner: 999 },
  looks: { button: "plate", table: "cards" },
};

<Kit theme={mine}><App /></Kit>`,
  values: `.checkout {
  --k-button-corner: 999px;
  --k-button-main-ground: #1b7a4b;
}`,
  pieces: `<Select
  label="City"
  options={cities}
  pieces={{
    option: "my-option",
    popup: { render: <MyPaper /> },
  }}
/>`,
  bare: `import { Select } from "kitaloo/bare/select";

/* your own CSS */
[data-k="select-option"][data-highlighted] {
  background: gold;
}`,
} as const;
