import { TextArea } from "kitaloo/text-area";

export default function Example() {
  return (
    <TextArea
      label="What is broken?"
      hint="The more exact, the quicker we find it"
      limit={160}
      start="The chain jumps in the third gear when I ride uphill. It began after the winter, and oil did not help. The back wheel also ticks."
    />
  );
}
