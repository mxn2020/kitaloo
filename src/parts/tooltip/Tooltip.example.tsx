import { Button } from "kitaloo/button";
import { Tooltip } from "kitaloo/tooltip";

export default function Example() {
  return (
    <Tooltip text="Saved 2 minutes ago">
      <Button>History</Button>
    </Tooltip>
  );
}
