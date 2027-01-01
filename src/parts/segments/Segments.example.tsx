import { IconGrid, IconList } from "kitaloo/icon";
import { Segments } from "kitaloo/segments";

export default function Example() {
  return (
    <>
      <Segments
        label="Time span"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        start="week"
      />
      <Segments
        label="View"
        isIconOnly
        options={[
          { value: "list", label: "List", icon: <IconList /> },
          { value: "grid", label: "Grid", icon: <IconGrid /> },
        ]}
      />
    </>
  );
}
