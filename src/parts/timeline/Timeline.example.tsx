import { IconCard, IconPhone } from "kitaloo/icon";
import { Timeline } from "kitaloo/timeline";

export default function Example() {
  return (
    <Timeline
      label="Repair 1048"
      items={[
        {
          id: "in",
          title: "Taken in",
          at: new Date("2027-03-01T09:12:00"),
          text: "City bike, back hub loose.",
        },
        {
          id: "call",
          title: "Karl was called",
          at: new Date("2027-03-02T11:40:00"),
          icon: <IconPhone />,
          kind: "accent",
        },
        {
          id: "wait",
          title: "The hub is on its way",
          at: new Date("2027-03-02T12:05:00"),
          kind: "warn",
        },
        {
          id: "paid",
          title: "Paid at the desk",
          at: new Date("2027-03-05T17:30:00"),
          icon: <IconCard />,
          kind: "good",
        },
      ]}
    />
  );
}
