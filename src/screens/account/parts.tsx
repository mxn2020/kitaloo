import { type ReactNode, useState } from "react";
import { useKit } from "../../core/context";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { Dialog } from "../../parts/dialog/Dialog";
import { IconPhone, IconScreen } from "../../parts/icon/icons";
import { PasswordField } from "../../parts/password-field/PasswordField";
import { TextField } from "../../parts/text-field/TextField";
import { toast } from "../../parts/toast/Toast";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { looksLikeMail } from "../sign-in/adapter";
import { CodeStep } from "../sign-in/CodeStep";
import { useWork } from "../sign-in/useWork";
import type { AccountAdapter, AccountData } from "./adapter";

export interface PartProps {
  adapter: AccountAdapter;
  data: AccountData;
  /** Runs a step; when a fresh proof is needed it asks for the code first. */
  run: (step: () => Promise<unknown>) => Promise<unknown>;
  change: (more: Partial<AccountData>) => void;
}
/** One row of the page: what it is at the side, the thing itself beside it. */
export function Row({
  title,
  lead,
  children,
}: {
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section data-k="account-row">
      <div data-k="account-about">
        <h2>{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      <div data-k="account-thing">{children}</div>
    </section>
  );
}

export function NameRow({ adapter, data, change }: PartProps) {
  const say = useWords(enAccount);
  const [name, setName] = useState(data.name);
  const { isBusy, fault, run } = useWork(say("account.failed"));
  const save = async () => {
    if (!(await run(async () => adapter.saveName?.(name.trim())))) return;
    change({ name: name.trim() });
    toast(say("account.saved"), { kind: "good" });
  };
  return (
    <Row title={say("account.name")} lead={say("account.name.hint")}>
      <form
        data-k="account-line"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <TextField
          label={say("account.name")}
          isLabelHidden
          autoComplete="name"
          value={name}
          onChange={setName}
          error={fault}
        />
        <Button type="submit" isBusy={isBusy} disabled={name.trim() === data.name}>
          {say("save")}
        </Button>
      </form>
    </Row>
  );
}

export function MailRow({ adapter, data, run: prove, change }: PartProps) {
  const say = useWords(enAccount);
  const [step, setStep] = useState<"" | "mail" | "code">("");
  const [mail, setMail] = useState("");
  const [wrong, setWrong] = useState<string>();
  const { isBusy, fault, run } = useWork(say("account.failed"));
  const address = mail.trim();
  const send = async () => {
    if (!looksLikeMail(address)) return setWrong(say("in.mail.wrong"));
    setWrong(undefined);
    if (await run(async () => prove(async () => adapter.mailCode?.(address)))) setStep("code");
  };
  return (
    <Row title={say("account.mail")}>
      <p data-k="account-value">{data.mail}</p>
      {adapter.changeMail && adapter.mailCode && (
        <Dialog
          title={say("account.mail.change")}
          lead={step !== "code" && say("account.mail.lead")}
          isOpen={step !== ""}
          onOpenChange={(open) => setStep(open ? "mail" : "")}
          trigger={<Button>{say("account.mail.change")}</Button>}
        >
          {step === "code" ? (
            <CodeStep
              mail={address}
              onAgain={async () => adapter.mailCode?.(address)}
              onOther={() => setStep("mail")}
              onCode={async (code) => {
                await adapter.changeMail?.(address, code);
                change({ mail: address });
                setStep("");
                setMail("");
                toast(say("account.mail.done", { mail: address }), { kind: "good" });
              }}
            />
          ) : (
            <form
              data-k="account-form"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void send();
              }}
            >
              <TextField
                label={say("account.mail.new")}
                type="email"
                autoComplete="email"
                value={mail}
                onChange={setMail}
                error={wrong ?? fault}
              />
              <Button type="submit" kind="main" isBusy={isBusy}>
                {say("forgot.do")}
              </Button>
            </form>
          )}
        </Dialog>
      )}
    </Row>
  );
}

export function PasswordRow({
  adapter,
  data,
  run: prove,
  change,
  least,
}: PartProps & { least: number }) {
  const say = useWords(enAccount);
  const [isOpen, setIsOpen] = useState(false);
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const [wrong, setWrong] = useState<string>();
  const { isBusy, fault, run } = useWork(say("account.failed"));
  const label = say(data.hasPassword ? "account.password.change" : "account.password.set");
  const save = async () => {
    if (next.length < least) return setWrong(say("in.password.short", { n: least }));
    setWrong(undefined);
    const isDone = await run(async () =>
      prove(async () => adapter.savePassword?.(next, data.hasPassword ? old : null)),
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
      <Dialog
        title={label}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        trigger={<Button>{label}</Button>}
      >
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
          {data.hasPassword && (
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

export function DevicesRow({ adapter, data, run, change }: PartProps) {
  const say = useWords(enAccount);
  const { language } = useKit();
  const others = data.devices.filter((one) => !one.isHere);
  const end = (work: () => Promise<unknown>, left: AccountData["devices"]) =>
    run(async () => {
      await work();
      change({ devices: left });
      toast(say("account.device.ended"));
    });
  return (
    <Row title={say("account.devices")}>
      <ul data-k="account-devices">
        {data.devices.map((one) => (
          <li key={one.id}>
            {one.isPhone ? <IconPhone /> : <IconScreen />}
            <span>
              <strong>{one.name}</strong>
              <small>
                {one.isHere
                  ? say("account.device.here")
                  : say("account.device.seen", {
                      when: one.seenAt.toLocaleDateString(language, { dateStyle: "medium" }),
                    })}
              </small>
            </span>
            {!one.isHere && adapter.endDevice && (
              <Button
                size="small"
                aria-label={say("account.device.end", { name: one.name })}
                onClick={() =>
                  void end(
                    async () => adapter.endDevice?.(one.id),
                    data.devices.filter((other) => other !== one),
                  )
                }
              >
                {say("account.out")}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 1 && adapter.endOthers && (
        <Button
          onClick={() =>
            void end(
              async () => adapter.endOthers?.(),
              data.devices.filter((one) => one.isHere),
            )
          }
        >
          {say("account.device.others")}
        </Button>
      )}
    </Row>
  );
}
