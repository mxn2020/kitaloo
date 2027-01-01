import { Button } from "kitaloo/button";
import { toast, Toaster } from "kitaloo/toast";

export default function Example() {
  return (
    <>
      <Button
        onClick={() =>
          toast("Invoice deleted", { onUndo: () => toast("It is back", { kind: "good" }) })
        }
      >
        Delete with a way back
      </Button>
      <Button
        onClick={() =>
          toast("The printer does not answer", {
            kind: "bad",
            more: "Is it switched on?",
            key: "printer",
          })
        }
      >
        Something fails
      </Button>
      {/* Once in the app is enough. */}
      <Toaster />
    </>
  );
}
