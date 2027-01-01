import { Progress } from "kitaloo/progress";

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: "1.25rem" }}>
      <Progress label="Uploading pictures" value={7} max={12} say="7 of 12" />
      <Progress label="Looking for parts" value={null} />
    </div>
  );
}
