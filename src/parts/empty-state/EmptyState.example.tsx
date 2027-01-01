import { Button } from "kitaloo/button";
import { EmptyState } from "kitaloo/empty-state";

export default function Example() {
  return (
    <EmptyState title="No repairs yet" action={<Button kind="main">Take in a bike</Button>}>
      Each bike you take in appears here with its state and its price.
    </EmptyState>
  );
}
