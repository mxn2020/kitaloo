import { useState } from "react";
import { Board, type BoardColumn } from "kitaloo/board";

interface Repair {
  id: string;
  bike: string;
  work: string;
}
const START: readonly BoardColumn<Repair>[] = [
  {
    id: "in",
    title: "Taken in",
    items: [
      { id: "1051", bike: "Karl's city bike", work: "Back hub loose" },
      { id: "1052", bike: "Bertha's cargo bike", work: "New chain" },
    ],
  },
  {
    id: "bench",
    title: "On the bench",
    most: 2,
    items: [{ id: "1049", bike: "Ada's racer", work: "True both wheels" }],
  },
  { id: "done", title: "Ready", items: [] },
];
export default function Example() {
  const [columns, setColumns] = useState(START);
  return (
    <Board
      label="Repairs of this week"
      columns={columns}
      onChange={setColumns}
      idOf={(one) => one.id}
      nameOf={(one) => one.bike}
    >
      {(one) => (
        <>
          <strong>{one.bike}</strong>
          <br />
          {one.work}
        </>
      )}
    </Board>
  );
}
