import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLatest } from "../../core/context";
import { Button } from "../../parts/button/Button";
import { Dialog } from "../../parts/dialog/Dialog";
import { EmptyState } from "../../parts/empty-state/EmptyState";
import { Skeleton } from "../../parts/skeleton/Skeleton";
import { toast } from "../../parts/toast/Toast";
import { PageHead } from "../../sections/page-head/PageHead";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { CodeStep } from "../sign-in/CodeStep";
import { Left } from "../sign-in/useWork";
import { type AccountAdapter, type AccountData, ProveAgain } from "./adapter";
import { DeleteRow } from "./DeleteRow";
import { PasswordRow } from "./PasswordRow";
import { DevicesRow, MailRow, NameRow, type PartProps, Row } from "./parts";

export interface AccountProps {
  adapter: AccountAdapter;
  /** Rows of the app itself, between password and data: language, plan, notifications. */
  children?: ReactNode;
  /** Characters a password needs. Default 10. */
  least?: number;
  /** Beside "Delete account": what else ends with it, for instance a running subscription. */
  deleteNote?: ReactNode;
  className?: string;
  pieces?: Pieces<"root">;
}
interface Waiting {
  step: () => Promise<unknown>;
  done: (answer: unknown) => void;
  fail: (error: Error) => void;
}
/**
 * The account page: name, mail address, password, devices, own data, signing out and deleting. What the adapter does
 * not offer is not shown. Steps that hurt can ask for a fresh code first (`throw new ProveAgain()`). Needs a `Toaster`
 * in the app.
 *
 * @example
 * <Account adapter={{ load: api.account, saveName: api.saveName, signOut: api.signOut, deleteAccount: api.deleteAccount }} />
 */
export function Account(props: AccountProps) {
  const { adapter, children, least = 10, deleteNote, className, pieces } = props;
  const say = useWords(enAccount);
  const [data, setData] = useState<AccountData | null>(null);
  const [fault, setFault] = useState<string>();
  const [proof, setProof] = useState<Waiting | null>(null);
  const latest = useLatest({ adapter, say });
  const load = useCallback(async () => {
    setFault(undefined);
    const now = latest.current;
    try {
      setData(await now.adapter.load());
    } catch (error) {
      setFault(sentence(error, now.say("account.load")));
    }
  }, [latest]);
  useEffect(() => {
    void load();
  }, [load]);
  /** Does a step; asks for a code in between when the app says so. Closing the question leaves everything as it was. */
  const prove = async (step: () => Promise<unknown>): Promise<unknown> => {
    try {
      return await step();
    } catch (error) {
      if (!(error instanceof ProveAgain) || !adapter.sendProof || !adapter.prove) throw error;
      await adapter.sendProof();
      return new Promise((done, fail) => setProof({ step, done, fail }));
    }
  };
  /** The same for buttons without a place of their own for faults. */
  const quietly = async (step: () => Promise<unknown>) => {
    try {
      await prove(step);
      return true;
    } catch (error) {
      if (!(error instanceof Left)) toast(sentence(error, say("account.failed")), { kind: "bad" });
      return false;
    }
  };
  if (!data)
    return (
      <Bit k="account" className={className} piece={pieces?.root} aria-busy={!fault}>
        <PageHead title={say("account.title")} />
        {fault ? (
          <EmptyState
            title={fault}
            action={<Button onClick={() => void load()}>{say("account.again")}</Button>}
          />
        ) : (
          <Skeleton lines={6} />
        )}
      </Bit>
    );
  const shared: PartProps = {
    adapter,
    data,
    run: prove,
    begin: async (open) => {
      if (await quietly(async () => adapter.isProven?.())) open();
    },
    change: (more) => setData({ ...data, ...more }),
  };
  return (
    <Bit k="account" className={className} piece={pieces?.root}>
      <PageHead
        title={say("account.title")}
        actions={
          <Button onClick={() => void quietly(adapter.signOut)}>{say("account.out")}</Button>
        }
      />
      <div data-k="account-rows">
        {adapter.saveName && <NameRow {...shared} />}
        <MailRow {...shared} />
        {adapter.savePassword && <PasswordRow {...shared} least={least} />}
        {data.devices.length > 0 && <DevicesRow {...shared} run={quietly} />}
        {children}
        {adapter.exportData && (
          <Row title={say("account.data")} lead={say("account.data.lead")}>
            <Button onClick={() => void quietly(async () => adapter.exportData?.())}>
              {say("account.data.get")}
            </Button>
          </Row>
        )}
        {adapter.deleteAccount && <DeleteRow {...shared} note={deleteNote} />}
      </div>
      <Dialog
        size="small"
        title={say("account.prove.title")}
        isOpen={proof !== null}
        onOpenChange={(open) => {
          if (open) return;
          proof?.fail(new Left());
          setProof(null);
        }}
      >
        {proof && (
          <CodeStep
            mail={data.mail}
            onAgain={async () => adapter.sendProof?.()}
            onCode={async (code) => {
              await adapter.prove?.(code);
              setProof(null);
              proof.step().then(proof.done, proof.fail);
            }}
          />
        )}
      </Dialog>
    </Bit>
  );
}
const sentence = (error: unknown, otherwise: string) =>
  error instanceof Error && error.message ? error.message : otherwise;
export { Row as AccountRow };
