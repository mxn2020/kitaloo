import { Badge } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { Card } from "kitaloo/card";

export default function Example() {
  return (
    <Card
      title="Karl Drais, city bike"
      lead="Brought in on Monday"
      corner={<Badge kind="warn">Waits for a part</Badge>}
      foot={<Button size="small">Call Karl</Button>}
    >
      The back hub is ordered and arrives on Thursday.
    </Card>
  );
}
