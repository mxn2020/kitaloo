import { Skeleton } from "kitaloo/skeleton";

export default function Example() {
  return (
    <div style={{ width: "100%", display: "flex", gap: "1rem" }}>
      <Skeleton kind="round" />
      <div style={{ flex: 1 }}>
        <Skeleton lines={3} />
      </div>
    </div>
  );
}
