import { type ReactNode, useId, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { trouble } from "../../core/save";
import { Avatar } from "../../parts/avatar/Avatar";
import { Badge, type BadgeProps } from "../../parts/badge/Badge";
import { Button } from "../../parts/button/Button";
import { Card } from "../../parts/card/Card";
import { TextArea } from "../../parts/text-area/TextArea";
import { enTalk } from "../../words/en/talk";
import { useWords } from "../../words/useWords";

export type Decision = "approved" | "denied" | "changed";
export interface ApprovalCardProps {
  /** What is asked for, as one sentence: "Publish the price list". */
  title: ReactNode;
  /** Who asks: a person, or an assistant. */
  from?: { name: string; src?: string };
  /** When, in words. */
  when?: ReactNode;
  /** Everything needed to decide: text, a `Diff`, a picture, costs. */
  children?: ReactNode;
  /** Short facts: `[["Cost", "€ 12"], ["Goes to", "1,240 people"]]`. */
  facts?: readonly (readonly [string, ReactNode])[];
  state?: "waiting" | "expired" | Decision;
  /** Gets the decision, and the words when a change is asked for. What it throws is shown, and nothing is decided. */
  onDecide: (decision: Decision, words: string) => unknown;
  /** Says on the button what happens: "Publish". */
  approveLabel?: string;
  denyLabel?: string;
  /** Offers the third way. Default yes. */
  canChange?: boolean;
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "facts">;
}
const KINDS: Readonly<Record<NonNullable<ApprovalCardProps["state"]>, BadgeProps["kind"]>> = {
  waiting: "warn",
  approved: "good",
  denied: "bad",
  changed: "accent",
  expired: "plain",
};
/**
 * Somebody, often an assistant, asks before doing something. Everything needed to decide is on the card, and there is a
 * third way beside yes and no: say what should be different.
 *
 * @example
 * <ApprovalCard title="Publish the price list" from={{ name: "Mira" }} approveLabel="Publish" onDecide={decide}>
 *   <Diff before={old} after={fresh} />
 * </ApprovalCard>
 */
export function ApprovalCard(props: ApprovalCardProps) {
  const { title, from, when, children, facts, state = "waiting", onDecide } = props;
  const { approveLabel, denyLabel, canChange = true, level = 3, className, pieces } = props;
  const say = useWords(enTalk);
  const id = useId();
  const [busy, setBusy] = useState<Decision | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [words, setWords] = useState("");
  const [fault, setFault] = useState<string>();
  const decide = async (decision: Decision) => {
    if (busy) return;
    setBusy(decision);
    const wrong = await trouble(() => onDecide(decision, words.trim()), say("ask.failed"));
    setBusy(null);
    setFault(wrong);
    if (!wrong) setIsAsking(false);
  };
  const buttons = isAsking ? (
    <form
      data-k="approval-change"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (words.trim()) void decide("changed");
      }}
    >
      <TextArea label={say("ask.reason")} rows={2} value={words} onChange={setWords} autoFocus />
      <div data-k="approval-buttons">
        <Button type="submit" kind="main" isBusy={busy === "changed"} disabled={!words.trim()}>
          {say("ask.send")}
        </Button>
        <Button kind="quiet" onClick={() => setIsAsking(false)}>
          {say("cancel")}
        </Button>
      </div>
    </form>
  ) : (
    <div data-k="approval-buttons">
      <Button kind="main" isBusy={busy === "approved"} onClick={() => void decide("approved")}>
        {approveLabel ?? say("ask.approve")}
      </Button>
      {canChange && <Button onClick={() => setIsAsking(true)}>{say("ask.change")}</Button>}
      <Button kind="quiet" isBusy={busy === "denied"} onClick={() => void decide("denied")}>
        {denyLabel ?? say("ask.deny")}
      </Button>
    </div>
  );
  return (
    <Card
      data-state={state}
      className={className}
      aria-labelledby={id}
      level={level}
      title={<span id={id}>{title}</span>}
      corner={<Badge kind={KINDS[state]}>{say(`ask.${state}`)}</Badge>}
      lead={
        (from || when) && (
          <span data-k="approval-from">
            {from && <Avatar {...from} size="1.5em" isQuiet />}
            <span>
              {from?.name}
              {from && when && " · "}
              {when}
            </span>
          </span>
        )
      }
      pieces={pieces?.root ? { root: pieces.root } : undefined}
    >
      <div data-k="approval-body">
        {children}
        {facts && (
          <Bit as="dl" k="approval-facts" piece={pieces?.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </Bit>
        )}
        {fault && (
          <p data-k="approval-fault" role="alert">
            {fault}
          </p>
        )}
        {state === "waiting" && buttons}
      </div>
    </Card>
  );
}
