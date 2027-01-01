import { useState } from "react";
import { Button } from "kitaloo/button";
import { ask, confirm, Questions } from "kitaloo/question";

export default function Example() {
  const [name, setName] = useState("Spring repairs");
  const [count, setCount] = useState(3);
  const rename = async () => {
    const next = await ask({
      title: "Rename the list",
      lead: "Everybody who shares it sees the new name.",
      label: "Name",
      start: name,
      most: 60,
      doLabel: "Save name",
    });
    if (next !== null) setName(next);
  };
  const remove = async () => {
    const isSure = await confirm({
      title: `Delete ${count} invoices?`,
      lead: "They are gone for good. The customers keep theirs.",
      doLabel: "Delete invoices",
      isDanger: true,
      // The window stays until it is done, and says so when it is not.
      onDo: () => new Promise((done) => setTimeout(done, 700)),
    });
    if (isSure) setCount(0);
  };
  return (
    <>
      <p>
        {name}: {count} invoices
      </p>
      <Button onClick={() => void rename()}>Rename</Button>
      <Button kind="danger" disabled={!count} onClick={() => void remove()}>
        Delete
      </Button>
      <Questions />
    </>
  );
}
