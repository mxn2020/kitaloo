import { Breadcrumb } from "kitaloo/breadcrumb";

export default function Example() {
  return (
    <Breadcrumb
      places={[
        { label: "Workshop", href: "#" },
        { label: "Customers", href: "#" },
        { label: "Karl Drais", href: "#" },
        { label: "Repairs", href: "#" },
        { label: "Repair 2041" },
      ]}
    />
  );
}
