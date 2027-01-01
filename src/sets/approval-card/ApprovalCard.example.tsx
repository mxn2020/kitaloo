import { useState } from "react";
import { ApprovalCard, type Decision } from "kitaloo/approval-card";
import { Diff } from "kitaloo/diff";

export default function Example() {
  const [state, setState] = useState<"waiting" | Decision>("waiting");
  return (
    <ApprovalCard
      title="Put the new opening hours online"
      from={{ name: "Assistant" }}
      when="10 minutes ago"
      approveLabel="Put online"
      facts={[
        ["Seen by", "about 300 people a day"],
        ["Cost", "nothing"],
      ]}
      state={state}
      onDecide={(decision) => setState(decision)}
    >
      <Diff before="Saturday: closed" after="Saturday: 8 to 12" />
    </ApprovalCard>
  );
}
