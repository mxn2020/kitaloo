import { Diff } from "kitaloo/diff";

const before = "We open at 9 and close at 17. On Saturdays the workshop is closed.";
const after = "We open at 8 and close at 17. On Saturdays the workshop is open until noon.";

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: "1.5rem" }}>
      <Diff before={before} after={after} />
      <Diff
        kind="lines"
        before={"monday: 9-17\nsaturday: closed\nsunday: closed"}
        after={"monday: 8-17\nsaturday: 8-12\nsunday: closed"}
      />
    </div>
  );
}
