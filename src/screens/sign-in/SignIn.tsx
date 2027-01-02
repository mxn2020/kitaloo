import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { Divider } from "../../parts/divider/Divider";
import { PasswordField } from "../../parts/password-field/PasswordField";
import { TextField } from "../../parts/text-field/TextField";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { arrive, looksLikeMail, type OtherWay, type SignedIn, type SignInAdapter } from "./adapter";
import { CodeStep } from "./CodeStep";
import { useWork } from "./useWork";

type Step = "here" | "mail" | "in" | "digits" | "up" | "forgot" | "fresh";
export interface SignInProps {
  /** What the app does; what is missing is not offered. */
  adapter: SignInAdapter;
  brand?: ReactNode;
  /** Words under the title: what one gets by signing in. */
  lead?: ReactNode;
  /** More ways in, for instance a passkey. */
  others?: readonly OtherWay[];
  /** Beside the form where there is room: a picture, or what the app is for. */
  beside?: ReactNode;
  /** Under the form: terms and privacy. */
  legal?: ReactNode;
  /** The address, when it is known already (an invitation). */
  mail?: string;
  /** `code`: first only the address, for apps where a code by mail is the usual way and makes the account too. */
  start?: "in" | "up" | "code";
  /** Somebody is signed in here already: the screen says who, and offers to go on or to sign in as somebody else. */
  here?: { mail: string; onGoOn: () => void } | undefined;
  /** Characters a password needs. Default 10. */
  least?: number;
  codeLength?: number;
  className?: string;
  pieces?: Pieces<"root" | "title" | "form" | "beside">;
}
/**
 * The whole sign-in: password AND code by mail side by side, making an account, and a new password for those who
 * forgot theirs. When another person signs in on the same device, the app is told to start afresh first, so that
 * nobody sees the things of the last one.
 *
 * @example
 * <SignIn brand="Harbour" adapter={{
 *   signIn: (mail, password) => api.signIn(mail, password),
 *   sendCode: (mail) => api.sendCode(mail),
 *   enterCode: (mail, code) => api.enterCode(mail, code),
 *   startAfresh: () => store.clear(),
 *   onDone: () => navigate("/"),
 * }} />
 */
export function SignIn(props: SignInProps) {
  const {
    adapter,
    brand,
    lead,
    others = [],
    beside,
    legal,
    least = 10,
    codeLength,
    className,
    pieces,
  } = props;
  const say = useWords(enAccount);
  const canCode = Boolean(adapter.sendCode && adapter.enterCode);
  const canPassword = Boolean(adapter.signIn);
  const first: Step = props.start === "code" && canCode && canPassword ? "mail" : "in";
  const [step, setStep] = useState<Step>(
    props.here ? "here" : props.start === "up" && adapter.signUp ? "up" : first,
  );
  const [mail, setMail] = useState(props.mail ?? "");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState<{ mail?: string; password?: string }>({});
  const { isBusy, fault, setFault, run } = useWork(say("in.failed"));
  const address = mail.trim();
  const go = (to: Step) => {
    setStep(to);
    setWrong({});
    setFault(undefined);
  };
  /** Checks what is typed; `least` 0 means no password is needed for this step. */
  const isFine = (needs: number): boolean => {
    const next = {
      ...(looksLikeMail(address) ? {} : { mail: say("in.mail.wrong") }),
      ...(password.length >= needs
        ? {}
        : {
            password: needs > 1 ? say("in.password.short", { n: needs }) : say("in.password.empty"),
          }),
    };
    setWrong(next);
    return !Object.keys(next).length;
  };
  const enter = (work: () => Promise<SignedIn> | undefined) =>
    run(async () => {
      const who = await work();
      if (who) await arrive(adapter, who);
    });
  const mailCode = async (to: Step) => {
    if (isFine(0) && (await run(async () => adapter.sendCode?.(address)))) go(to);
  };
  const submit = () => {
    if (step === "up")
      return isFine(least) && enter(() => adapter.signUp?.(address, password, name.trim()));
    if (step === "forgot") return mailCode("fresh");
    if (!canPassword || step === "mail") return mailCode("digits");
    return isFine(1) && enter(() => adapter.signIn?.(address, password));
  };
  const titles = {
    here: "here.title",
    mail: "in.title",
    in: "in.title",
    digits: "code.title",
    up: "up.title",
    forgot: "forgot.title",
    fresh: "forgot.title",
  } as const;
  const doing =
    step === "up"
      ? "up.do"
      : step === "forgot"
        ? "forgot.do"
        : canPassword && step === "in"
          ? "in.do"
          : "in.code.only";
  const isNew = step === "up" || step === "fresh";
  const passwordField = (
    <PasswordField
      label={say(step === "fresh" ? "forgot.new" : "in.password")}
      name="password"
      isNew={isNew}
      ownWords={[address.split("@")[0] ?? "", name]}
      value={password}
      error={wrong.password}
      onChange={(text) => {
        setPassword(text);
        setWrong({ ...wrong, password: undefined });
      }}
    />
  );
  const form = (
    <form
      data-k="sign-in-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {step === "forgot" && <p>{say("forgot.lead")}</p>}
      {step === "up" && (
        <TextField
          label={say("up.name")}
          name="name"
          autoComplete="name"
          value={name}
          onChange={setName}
        />
      )}
      <TextField
        label={say("in.mail")}
        name="email"
        type="email"
        autoComplete={step === "up" ? "email" : "username"}
        autoCapitalize="none"
        spellCheck={false}
        value={mail}
        error={wrong.mail}
        onChange={(text) => {
          setMail(text);
          setWrong({ ...wrong, mail: undefined });
        }}
      />
      {step !== "forgot" && step !== "mail" && (canPassword || step === "up") && passwordField}
      {fault && <Banner kind="bad">{fault}</Banner>}
      <Button type="submit" kind="main" isWide isBusy={isBusy}>
        {say(doing)}
      </Button>
      {step === "in" && canPassword && canCode && (
        <>
          <Divider>{say("in.or")}</Divider>
          <Button isWide disabled={isBusy} onClick={() => void mailCode("digits")}>
            {say("in.code")}
          </Button>
        </>
      )}
      {(step === "in" || step === "mail") &&
        others.map((one) => (
          <Button
            key={one.id}
            isWide
            icon={one.icon}
            onClick={() => void run(async () => one.onChoose())}
          >
            {one.label}
          </Button>
        ))}
      <div data-k="sign-in-ways">
        {step === "in" && canPassword && adapter.newPassword && adapter.sendCode && (
          <Button size="small" kind="quiet" onClick={() => go("forgot")}>
            {say("in.forgot")}
          </Button>
        )}
        {step === first && adapter.signUp && (
          <Button size="small" kind="quiet" onClick={() => go("up")}>
            {say("in.new")}
          </Button>
        )}
        {step !== "in" && canPassword && (
          <Button size="small" kind="quiet" onClick={() => go("in")}>
            {say(step === "up" ? "in.have" : "in.byPassword")}
          </Button>
        )}
      </div>
    </form>
  );
  const known = props.here && (
    <div data-k="sign-in-form">
      <p>{say("here.lead", { mail: props.here.mail })}</p>
      <Button kind="main" isWide onClick={props.here.onGoOn}>
        {say("here.go")}
      </Button>
      <Button isWide onClick={() => go(first)}>
        {say("here.change")}
      </Button>
    </div>
  );
  const arriveWith = async (code: string) => {
    const who =
      step === "fresh"
        ? await adapter.newPassword?.(address, code, password)
        : await adapter.enterCode?.(address, code);
    if (who) await arrive(adapter, who);
  };
  const digits = (
    <CodeStep
      mail={address}
      {...(codeLength ? { length: codeLength } : {})}
      onAgain={async () => adapter.sendCode?.(address)}
      onOther={() => go(step === "fresh" ? "forgot" : first)}
      onCode={async (code) => {
        if (step === "fresh" && !isFine(least))
          throw new Error(say("in.password.short", { n: least }));
        await arriveWith(code);
      }}
    />
  );
  return (
    <Bit k="sign-in" data-step={step} className={className} piece={pieces?.root}>
      <div data-k="sign-in-sides">
        <Bit k="sign-in-main" piece={pieces?.form}>
          {brand && <div data-k="sign-in-brand">{brand}</div>}
          <Bit as="h1" k="sign-in-title" style={fit(say(titles[step]))} piece={pieces?.title}>
            {say(titles[step])}
          </Bit>
          {lead && (step === first || step === "up") && <p data-k="sign-in-lead">{lead}</p>}
          {step === "fresh" && passwordField}
          {step === "here" ? known : step === "digits" || step === "fresh" ? digits : form}
          {legal && <div data-k="sign-in-legal">{legal}</div>}
        </Bit>
        {beside && (
          <Bit as="aside" k="sign-in-beside" piece={pieces?.beside}>
            {beside}
          </Bit>
        )}
      </div>
    </Bit>
  );
}
