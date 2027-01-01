import { Badge } from "kitaloo/badge";

export default function Example() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge kind="accent">New</Badge>
      <Badge kind="good">Paid</Badge>
      <Badge kind="warn">Due tomorrow</Badge>
      <Badge kind="bad">Overdue</Badge>
      <Badge look="line">A word in a line</Badge>
    </>
  );
}
