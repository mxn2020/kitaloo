import { UsageMeter } from "kitaloo/usage-meter";

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: "1.25rem" }}>
      <UsageMeter label="Pictures" used={1.2} all={5} say={(n) => `${n} GB`} />
      <UsageMeter label="Repairs this month" used={44} all={50} hint="Starts anew on 1 April." />
    </div>
  );
}
