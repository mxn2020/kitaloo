import { useState } from "react";
import { Button } from "kitaloo/button";
import { Confirm, Dialog } from "kitaloo/dialog";
import { TextField } from "kitaloo/text-field";

export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Dialog
        trigger={<Button>Rename</Button>}
        title="Rename the list"
        lead="Everybody who shares it sees the new name."
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        actions={
          <Button kind="main" onClick={() => setIsOpen(false)}>
            Save name
          </Button>
        }
      >
        <TextField label="Name" start="Spring repairs" />
      </Dialog>
      <Confirm
        trigger={<Button kind="danger">Delete</Button>}
        title="Delete 3 invoices?"
        lead="They are gone for good. The customers keep theirs."
        doLabel="Delete invoices"
        isDanger
        onDo={() => new Promise((done) => setTimeout(done, 700))}
      />
    </>
  );
}
