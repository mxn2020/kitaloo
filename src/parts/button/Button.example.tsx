import { Button } from "kitaloo/button";
import { IconArrowRight, IconSend } from "kitaloo/icon";

export default function Example() {
  return (
    <>
      <Button kind="main" icon={<IconSend />}>
        Send invoice
      </Button>
      <Button>Save as draft</Button>
      <Button kind="quiet" after={<IconArrowRight />}>
        Preview
      </Button>
      <Button kind="danger">Delete</Button>
      <Button kind="main" isBusy>
        Sending
      </Button>
      <Button size="small">Small</Button>
      <Button size="big">Big</Button>
    </>
  );
}
