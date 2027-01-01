import { useState } from "react";
import { SortableList } from "kitaloo/sortable-list";

export default function Example() {
  const [jobs, setJobs] = useState([
    "Take off the wheel",
    "Change the hub",
    "True the spokes",
    "Test ride",
  ]);
  return (
    <div style={{ width: "100%" }}>
      <SortableList
        label="Order of work"
        items={jobs}
        onChange={(next) => setJobs([...next])}
        idOf={(one) => one}
        nameOf={(one) => one}
      >
        {(one) => one}
      </SortableList>
    </div>
  );
}
