import { useState } from "react";
import { Button } from "kitaloo/button";
import { type Column, DataTable } from "kitaloo/data-table";
import { readNumber } from "kitaloo/number-field";
import { toast } from "kitaloo/toast";

interface Repair {
  id: string;
  who: string;
  bike: string;
  ready: Date;
  price: number;
}
const first: readonly Repair[] = [
  { id: "2041", who: "Karl Drais", bike: "City bike", ready: new Date(2027, 2, 9), price: 64 },
  { id: "2042", who: "Ada Lovelace", bike: "Race bike", ready: new Date(2027, 2, 4), price: 218.5 },
  {
    id: "2043",
    who: "Grace Hopper",
    bike: "Cargo bike",
    ready: new Date(2027, 2, 12),
    price: 1040,
  },
  { id: "2044", who: "Mary Jackson", bike: "Folding bike", ready: new Date(2027, 2, 5), price: 35 },
];

export default function Example() {
  const [repairs, setRepairs] = useState(first);
  const columns: readonly Column<Repair>[] = [
    { key: "who", label: "Customer", get: (one) => one.who },
    { key: "bike", label: "Bike", get: (one) => one.bike, weight: "less" },
    { key: "ready", label: "Ready on", get: (one) => one.ready },
    {
      key: "price",
      label: "Price in €",
      align: "end",
      get: (one) => one.price,
      onEdit: (row, text) => {
        const price = readNumber(text, "en") ?? -1;
        if (!(price >= 0)) throw new Error("Only a number, please");
        setRepairs(repairs.map((one) => (one === row ? { ...one, price } : one)));
      },
    },
  ];
  return (
    <DataTable
      label="Repairs"
      isLabelShown
      rows={repairs}
      columns={columns}
      idOf={(one) => one.id}
      exportAs="repairs.csv"
      actions={(one) => [{ label: `Call ${one.who}` }, { label: "Print label" }]}
      bulk={(chosen, done) => (
        <Button
          size="small"
          kind="danger"
          onClick={() => {
            setRepairs(repairs.filter((one) => !chosen.includes(one)));
            done();
            toast(`${chosen.length} deleted`, { onUndo: () => setRepairs(repairs) });
          }}
        >
          Delete
        </Button>
      )}
    />
  );
}
