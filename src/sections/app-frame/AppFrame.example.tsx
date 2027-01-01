import { useState } from "react";
import { AppFrame } from "kitaloo/app-frame";
import { IconCalendar, IconHome, IconSettings, IconUser } from "kitaloo/icon";

const places = [
  { id: "home", label: "Repairs", href: "#repairs", icon: <IconHome />, count: 4 },
  { id: "day", label: "Calendar", href: "#calendar", icon: <IconCalendar /> },
  { id: "who", label: "Customers", href: "#customers", icon: <IconUser /> },
  { id: "set", label: "Settings", href: "#settings", icon: <IconSettings />, isLast: true },
];

export default function Example() {
  const [here, setHere] = useState("#repairs");
  const place = places.find((one) => one.href === here);
  return (
    <AppFrame brand="Workshop" places={places} here={place?.id ?? ""} onGo={setHere}>
      <h2 style={{ margin: 0 }}>{place?.label ?? "Start"}</h2>
      <p>The frame stays while the page changes.</p>
    </AppFrame>
  );
}
