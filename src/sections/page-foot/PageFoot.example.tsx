import { PageFoot } from "kitaloo/page-foot";

export default function Example() {
  return (
    <PageFoot
      level={3}
      brand="Workbench"
      lead="Repairs, bills and customers of a bicycle workshop."
      groups={[
        {
          title: "Workshop",
          links: [
            { label: "Prices", href: "#prices" },
            { label: "Questions", href: "#questions" },
          ],
        },
        {
          title: "News",
          links: [
            { label: "Changes", href: "#changes" },
            { label: "State of the service", href: "#state" },
          ],
        },
        {
          title: "Law",
          links: [
            { label: "Privacy", href: "#privacy" },
            { label: "Terms", href: "#terms" },
            { label: "Contact", href: "#contact" },
          ],
        },
      ]}
      small="© 2027 Workbench. All prices include VAT."
    />
  );
}
