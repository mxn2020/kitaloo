import { useState } from "react";
import { Banner } from "kitaloo/banner";
import { Button } from "kitaloo/button";

export default function Example() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div style={{ width: "100%", display: "grid", gap: "0.75rem" }}>
      {isOpen && (
        <Banner
          kind="warn"
          title="Your card expires this month"
          onClose={() => setIsOpen(false)}
          actions={<Button size="small">Add a new card</Button>}
        >
          Without a new one the plan ends on 31 March.
        </Banner>
      )}
      <Banner kind="good">All 12 invoices are paid.</Banner>
      <Banner kind="bad">The server did not answer. Your text is still here.</Banner>
    </div>
  );
}
