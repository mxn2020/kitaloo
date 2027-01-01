import { useState } from "react";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { Confirm } from "../../parts/dialog/Confirm";
import { Dialog } from "../../parts/dialog/Dialog";
import { PasswordField } from "../../parts/password-field/PasswordField";
import { toast } from "../../parts/toast/Toast";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { useWork } from "../sign-in/useWork";
import { type PartProps, Row } from "./parts";

/** Setting, changing and, where the app allows it, removing the password. */
export function PasswordRow({
  adapter,
  data,
  run: prove,
  begin,
  change,
  least,
}: PartProps & { least: number }) {
  const say = useWords(enAccount);
  const [isOpen, setIsOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const [wrong, setWrong] = useState<string>();
  const { isBusy, fault, run } = useWork(say("account.failed"));
  const needsOld = data.hasPassword && adapter.needsOldPassword !== false;
  const label = say(data.hasPassword ? "account.password.change" : "account.password.set");
  const save = async () => {
    if (next.length < least) return setWrong(say("in.password.short", { n: least }));
    setWrong(undefined);
    const isDone = await run(async () =>
      prove(async () => adapter.savePassword?.(next, needsOld ? old : null)),
    );
    if (!isDone) return;
    change({ hasPassword: true });
    setIsOpen(false);
    setOld("");
    setNext("");
    toast(say("account.password.done"), { kind: "good" });
  };
  return (
    <Row
      title={say("account.password")}
      lead={say(data.hasPassword ? "account.password.has" : "account.password.none")}
    >
      <Button onClick={() => void begin(() => setIsOpen(true))}>{label}</Button>
      {data.hasPassword && adapter.removePassword && (
        <Button kind="quiet" onClick={() => void begin(() => setIsLeaving(true))}>
          {say("account.password.remove")}
        </Button>
      )}
      <Confirm
        title={say("account.password.remove.sure")}
        lead={say("account.password.remove.lead")}
        doLabel={say("account.password.remove")}
        isOpen={isLeaving}
        onOpenChange={setIsLeaving}
        onDo={async () => {
          await prove(async () => adapter.removePassword?.());
          change({ hasPassword: false });
          toast(say("account.password.removed"), { kind: "good" });
        }}
      />
      <Dialog title={label} isOpen={isOpen} onOpenChange={setIsOpen}>
        <form
          data-k="account-form"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          {/* Password managers need to know whose password it is. */}
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={data.mail}
            readOnly
            hidden
          />
          {needsOld && (
            <PasswordField label={say("account.password.old")} value={old} onChange={setOld} />
          )}
          <PasswordField
            label={say("account.password.new")}
            isNew
            ownWords={[data.name, data.mail.split("@")[0] ?? ""]}
            value={next}
            onChange={setNext}
            error={wrong}
          />
          {fault && <Banner kind="bad">{fault}</Banner>}
          <Button type="submit" kind="main" isBusy={isBusy}>
            {say("save")}
          </Button>
        </form>
      </Dialog>
    </Row>
  );
}
