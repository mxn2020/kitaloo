import { type ReactNode, useState } from "react";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { Dialog } from "../../parts/dialog/Dialog";
import { TextField } from "../../parts/text-field/TextField";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { useWork } from "../sign-in/useWork";
import { type PartProps, Row } from "./parts";

/** The end: a code first when one is needed, then a word to type, so that no slip of the hand does it, and nothing that talks people out of it. */
export function DeleteRow(props: PartProps & { note: ReactNode }) {
  const { adapter, run: prove, begin, note } = props;
  const say = useWords(enAccount);
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const { isBusy, fault, run } = useWork(say("account.failed"));
  const word = say("account.delete.word");
  const isRight = typed.trim().toLocaleLowerCase() === word.toLocaleLowerCase();
  return (
    <Row title={say("account.delete")} lead={say("account.delete.lead")}>
      {note && <Banner kind="warn">{note}</Banner>}
      <Button kind="danger" onClick={() => void begin(() => setIsOpen(true))}>
        {say("account.delete")}
      </Button>
      <Dialog
        title={say("account.delete")}
        lead={say("account.delete.lead")}
        size="small"
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          setTyped("");
        }}
      >
        <form
          data-k="account-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (isRight) void run(async () => prove(async () => adapter.deleteAccount?.()));
          }}
        >
          <TextField
            label={say("account.delete.type", { word })}
            value={typed}
            onChange={setTyped}
            autoComplete="off"
            autoCapitalize="none"
          />
          {fault && <Banner kind="bad">{fault}</Banner>}
          <Button type="submit" kind="danger" isBusy={isBusy} disabled={!isRight}>
            {say("account.delete.do")}
          </Button>
        </form>
      </Dialog>
    </Row>
  );
}
