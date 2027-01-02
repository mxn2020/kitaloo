import { IconCard, IconFile } from "kitaloo/icon";
import { Tree } from "kitaloo/tree";

const file = (id: string, label: string) => ({ id, label, icon: <IconFile size="1.1em" /> });

export default function Example() {
  return (
    <Tree
      label="Papers of the workshop"
      open={["bills", "march"]}
      start="1048"
      items={[
        {
          id: "bills",
          label: "Bills",
          icon: <IconCard size="1.1em" />,
          children: [
            {
              id: "march",
              label: "March",
              children: [file("1048", "1048 Karl"), file("1049", "1049 Bertha")],
            },
            { id: "april", label: "April", children: [] },
          ],
          after: 2,
        },
        {
          id: "plans",
          label: "Drawings",
          children: [file("frame", "Cargo frame"), file("stand", "Repair stand")],
        },
        file("rules", "House rules"),
      ]}
    />
  );
}
