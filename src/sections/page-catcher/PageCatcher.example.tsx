import { useState } from "react";
import { Button } from "kitaloo/button";
import { PageCatcher } from "kitaloo/page-catcher";

function Page() {
  const [isBroken, setIsBroken] = useState(false);
  if (isBroken) throw new Error("The list has no end");
  return <Button onClick={() => setIsBroken(true)}>Break this page</Button>;
}

export default function Example() {
  return (
    <PageCatcher homeHref="#start">
      <Page />
    </PageCatcher>
  );
}
