import { Button } from "kitaloo/button";
import { Checkbox } from "kitaloo/checkbox";
import { Sheet } from "kitaloo/sheet";

export default function Example() {
  return (
    <>
      <Sheet trigger={<Button>From the side</Button>} title="Repair 2041">
        <p>Front wheel bent, two spokes broken.</p>
      </Sheet>
      <Sheet
        side="bottom"
        trigger={<Button>From below</Button>}
        title="What needs doing?"
        actions={<Button kind="main">Show 4 repairs</Button>}
      >
        <Checkbox label="Brakes" start />
        <Checkbox label="Wheels" />
        <Checkbox label="Lights" />
      </Sheet>
    </>
  );
}
