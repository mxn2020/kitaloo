import { useState } from "react";
import { type Display, DisplaySettings } from "kitaloo/display-settings";

/** In an app: `const [display, setDisplay] = useDisplay();`, which also applies it to the page. */
export default function Example() {
  const [display, setDisplay] = useState<Display>({
    mode: "system",
    letters: 1.15,
    isStill: false,
  });
  return <DisplaySettings value={display} onChange={setDisplay} />;
}
