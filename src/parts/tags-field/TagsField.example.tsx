import { TagsField } from "kitaloo/tags-field";

export default function Example() {
  return (
    <TagsField
      label="Skills"
      start={["Wheel building", "Welding"]}
      suggestions={["Brakes", "Electrics", "Painting"]}
    />
  );
}
