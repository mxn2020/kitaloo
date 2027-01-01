import { FileDrop } from "kitaloo/file-drop";

export default function Example() {
  return (
    <FileDrop
      label="Pictures of the damage"
      hint="Nothing is sent from this page"
      accept="image/*"
      most={4}
      mostBytes={8_000_000}
    />
  );
}
