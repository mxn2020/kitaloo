import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useKit } from "../../core/context";
import { trouble } from "../../core/save";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { Confirm } from "../../parts/dialog/Confirm";
import { TextField } from "../../parts/text-field/TextField";
import { toast } from "../../parts/toast/Toast";
import {
  type Period,
  type Plan,
  PlanCards,
  type PlanRow,
} from "../../sections/plan-cards/PlanCards";
import { sayMoney } from "../../sections/plan-cards/money";
import { PageHead } from "../../sections/page-head/PageHead";
import { enSections } from "../../words/en/sections";
import { useWords } from "../../words/useWords";

export type { Period, Plan, PlanRow } from "../../sections/plan-cards/PlanCards";

/** What somebody has now. */
export interface Subscription {
  planId: string;
  period: Period;
  /** The day it renews, or ends when it is cancelled. */
  until: Date;
  isCancelled?: boolean;
}
export interface Bill {
  id: string;
  day: Date;
  label: string;
  cents: number;
  href: string;
}
/** What the app does behind the plans. Prices shown here are never believed by a server: it knows its own. */
export interface PlansAdapter {
  /** Leads to paying, usually to another page. `code` is the one that was accepted. */
  buy: (planId: string, period: Period, code?: string) => Promise<unknown>;
  /** Answers with what the code does ("3 months free"), or null when nobody knows it. */
  checkCode?: (code: string) => Promise<string | null>;
  cancel?: () => Promise<unknown>;
  resume?: () => Promise<unknown>;
}
export interface PlansProps {
  plans: readonly Plan[];
  adapter: PlansAdapter;
  currency?: string;
  now?: Subscription;
  bills?: readonly Bill[];
  compare?: readonly PlanRow[];
  lead?: ReactNode;
  className?: string;
  pieces?: Pieces<"root">;
}
/**
 * Plans and everything around them: what one has and until when, cancelling in two presses, a discount code, invoices.
 * Needs a `Toaster` in the app.
 *
 * @example
 * <Plans plans={plans} now={subscription} adapter={{ buy: api.buy, cancel: api.cancel, resume: api.resume }} />
 */
export function Plans(props: PlansProps) {
  const {
    plans,
    adapter,
    currency = "EUR",
    now,
    bills = [],
    compare,
    lead,
    className,
    pieces,
  } = props;
  const say = useWords(enSections);
  const { language } = useKit();
  const [busy, setBusy] = useState<string>();
  const [fault, setFault] = useState<string>();
  const [code, setCode] = useState("");
  const [used, setUsed] = useState<{ code: string; words: string }>();
  const [codeFault, setCodeFault] = useState<string>();
  const plan = plans.find((one) => one.id === now?.planId);
  const day = (date: Date) => date.toLocaleDateString(language, { dateStyle: "long" });
  const buy = async (wanted: Plan, period: Period) => {
    setBusy(wanted.id);
    setFault(await trouble(() => adapter.buy(wanted.id, period, used?.code), say("plans.failed")));
    setBusy(undefined);
  };
  const check = async () => {
    const typed = code.trim();
    if (!typed) return;
    setBusy("code");
    const wrong = await trouble(async () => {
      const words = await adapter.checkCode?.(typed);
      if (!words) throw new Error(say("plans.code.bad"));
      setUsed({ code: typed, words });
    }, say("plans.failed"));
    setCodeFault(wrong);
    setBusy(undefined);
  };
  const resume = async () => {
    const wrong = await trouble(async () => void (await adapter.resume?.()), say("plans.failed"));
    toast(wrong ?? say("plans.resumed"), { kind: wrong ? "bad" : "good" });
  };
  const values = now && plan && { name: plan.name, day: day(now.until) };
  return (
    <Bit k="plans-page" className={className} piece={pieces?.root}>
      <PageHead title={say("plans.title")} lead={lead} />
      {values &&
        (now.isCancelled ? (
          <Banner
            actions={
              adapter.resume && (
                <Button size="small" kind="main" onClick={() => void resume()}>
                  {say("plans.resume")}
                </Button>
              )
            }
          >
            {say("plans.until", values)}
          </Banner>
        ) : (
          <div data-k="plans-now">
            <p>
              {say("plans.renews", {
                ...values,
                sum: sayMoney(plan[now.period] ?? 0, currency, language),
              })}
            </p>
            {adapter.cancel && (
              <Confirm
                trigger={<Button size="small">{say("plans.cancel")}</Button>}
                title={say("plans.cancel.title", values)}
                lead={say("plans.cancel.text", values)}
                doLabel={say("plans.cancel")}
                isDanger
                onDo={async () => {
                  await adapter.cancel?.();
                  toast(say("plans.cancelled"));
                }}
              />
            )}
          </div>
        ))}
      {fault && <Banner kind="bad">{fault}</Banner>}
      <PlanCards
        plans={plans}
        currency={currency}
        {...(now ? { current: now.planId } : {})}
        {...(busy ? { busy } : {})}
        {...(compare ? { compare } : {})}
        onChoose={(one, period) => void buy(one, period)}
      />
      {adapter.checkCode && (
        <form
          data-k="plans-code"
          onSubmit={(event) => {
            event.preventDefault();
            void check();
          }}
        >
          <TextField
            label={say("plans.code")}
            value={code}
            onChange={(text) => {
              setCode(text);
              setCodeFault(undefined);
            }}
            error={codeFault}
            hint={used && say("plans.code.good", { words: used.words })}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <Button type="submit" isBusy={busy === "code"}>
            {say("plans.code.use")}
          </Button>
        </form>
      )}
      {bills.length > 0 && (
        <section data-k="plans-bills">
          <h2 style={fit(say("plans.bills"))}>{say("plans.bills")}</h2>
          <ul>
            {bills.map((one) => (
              <li key={one.id}>
                <span>{one.day.toLocaleDateString(language, { dateStyle: "medium" })}</span>
                <span>{one.label}</span>
                <strong>{sayMoney(one.cents, currency, language)}</strong>
                <Button
                  size="small"
                  href={one.href}
                  aria-label={`${say("plans.bill.get")}: ${one.label}, ${day(one.day)}`}
                >
                  {say("plans.bill.get")}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Bit>
  );
}
