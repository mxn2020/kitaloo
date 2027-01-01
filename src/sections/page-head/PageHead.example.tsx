import { Button } from "kitaloo/button";
import { PageHead } from "kitaloo/page-head";

export default function Example() {
  return (
    <PageHead
      level={2}
      title="Repairs"
      lead="4 bikes wait for a part, 2 can be picked up."
      actions={<Button kind="main">Take in a bike</Button>}
    />
  );
}
