import { type ReactNode, useState } from "react";
import { Button } from "../../parts/button/Button";
import { CodeInput } from "../../parts/code-input/CodeInput";
import { enAccount } from "../../words/en/account";
import { useWords } from "../../words/useWords";
import { CodeStays } from "./adapter";
import { useWait, useWork } from "./useWork";

export interface CodeStepProps {
  mail: string;
  /** Mails another code. */
  onAgain: () => Promise<unknown>;
  /** With the last character the code goes off by itself. */
  onCode: (code: string) => Promise<unknown>;
  onOther?: () => void;
  length?: number;
  children?: ReactNode;
}
/** "Look into your mail": the code, a new one after half a minute, and the way back to another address. */
export function CodeStep({ mail, onAgain, onCode, onOther, length = 6, children }: CodeStepProps) {
  const say = useWords(enAccount);
  const [code, setCode] = useState("");
  const [news, setNews] = useState("");
  const [isKept, setIsKept] = useState(false);
  const [left, wait] = useWait();
  const { isBusy, fault, setFault, run } = useWork(say("in.failed"));
  const enter = async (typed: string) => {
    let stays = false;
    const isDone = await run(async () => {
      try {
        await onCode(typed);
      } catch (error) {
        stays = error instanceof CodeStays;
        throw error;
      }
    });
    setIsKept(stays);
    if (!isDone && !stays) setCode("");
  };
  const again = async () => {
    setNews("");
    if (!(await run(onAgain))) return;
    setCode("");
    setIsKept(false);
    wait(30);
    setNews(say("code.sent"));
  };
  return (
    <div data-k="code-step">
      <p>{say("code.lead", { mail })}</p>
      <CodeInput
        label={say("code.label")}
        length={length}
        value={code}
        isReadOnly={isBusy}
        autoFocus
        error={fault}
        hint={news || say("code.spam")}
        onChange={(text) => {
          setCode(text);
          setIsKept(false);
          if (fault && text) setFault(undefined);
        }}
        onDone={(text) => void enter(text)}
      />
      {children}
      {isKept && (
        <Button kind="main" isWide isBusy={isBusy} onClick={() => void enter(code)}>
          {say("account.again")}
        </Button>
      )}
      <div data-k="sign-in-ways">
        <Button size="small" disabled={left > 0} isBusy={isBusy} onClick={() => void again()}>
          {left > 0 ? say("code.wait", { n: left }) : say("code.again")}
        </Button>
        {onOther && (
          <Button size="small" kind="quiet" onClick={onOther}>
            {say("code.change")}
          </Button>
        )}
      </div>
    </div>
  );
}
