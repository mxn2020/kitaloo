import { type ReactElement, type ReactNode, useState } from "react";
import type { Pieces } from "../../core/Bit";
import { trouble } from "../../core/save";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { CopyButton } from "../../parts/copy-button/CopyButton";
import { Dialog } from "../../parts/dialog/Dialog";
import { IconLink, IconShare } from "../../parts/icon/icons";
import { RadioGroup } from "../../parts/radio-group/RadioGroup";
import type { Option } from "../../parts/select/Select";
import { TextField } from "../../parts/text-field/TextField";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface ShareSheetProps {
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title?: ReactNode;
  /** What is shared, for the other app that gets the link. */
  name: string;
  /** null: nothing is shared yet, and a button makes the link. */
  link: string | null;
  /** Makes the link. Left out, the link is always there. */
  onMake?: () => Promise<unknown>;
  /** Ends sharing; the old link must not work any more. */
  onStop?: () => Promise<unknown>;
  /** Who can open it: "Anyone with the link", "Only my team". */
  access?: readonly Option[];
  accessValue?: string;
  onAccess?: (value: string) => Promise<unknown>;
  /** More at the lower end: a code to scan, an end date. */
  children?: ReactNode;
  pieces?: Pieces<"popup" | "title" | "body" | "actions">;
}
const canSend = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

/**
 * Showing something to others: make a link, copy it, hand it to another app, decide who may open it, end it again.
 *
 * @example
 * <ShareSheet trigger={<Button>Share</Button>} name="Trip to Ghent" link={link} onMake={make} onStop={stop} />
 */
export function ShareSheet(props: ShareSheetProps) {
  const { trigger, isOpen, onOpenChange, title, name, link, onMake, onStop, children } = props;
  const { access, accessValue, onAccess, pieces } = props;
  const say = useWords(enSite);
  const [work, setWork] = useState<"make" | "stop" | "access" | null>(null);
  const [fault, setFault] = useState<string>();
  const [isEnded, setIsEnded] = useState(false);
  const run = async (kind: "make" | "stop" | "access", job: () => Promise<unknown>) => {
    if (work) return;
    setWork(kind);
    setFault(undefined);
    setIsEnded(false);
    let isDone = false;
    // Only a fault is a sentence here; what the app answers with is its own business.
    const text = await trouble(async () => {
      await job();
      isDone = true;
    }, say("share.failed"));
    setWork(null);
    setFault(text);
    if (kind === "stop" && isDone) setIsEnded(true);
  };
  return (
    <Dialog
      {...{ trigger, isOpen, onOpenChange, pieces }}
      size="small"
      title={title ?? say("share.title")}
    >
      <div data-k="share">
        {link === null ? (
          <>
            {isEnded && <Banner kind="good">{say("share.stopped")}</Banner>}
            <p>{say("share.none")}</p>
            {onMake && (
              <Button
                kind="main"
                icon={<IconLink />}
                isBusy={work === "make"}
                onClick={() => void run("make", onMake)}
              >
                {say("share.make")}
              </Button>
            )}
          </>
        ) : (
          <>
            <TextField
              label={say("share.link")}
              readOnly
              dir="ltr"
              value={link}
              onFocus={(event) => event.currentTarget.select()}
            />
            <div data-k="share-ways">
              <CopyButton text={link} label={say("share.copy")} kind="main" size="normal" />
              {canSend() && (
                <Button
                  icon={<IconShare />}
                  onClick={() => {
                    // Closing the other app's window is no fault.
                    navigator.share({ title: name, url: link }).catch(() => undefined);
                  }}
                >
                  {say("share.send")}
                </Button>
              )}
            </div>
            {access && access.length > 1 && (
              <RadioGroup
                label={say("share.who")}
                options={access}
                value={accessValue}
                isDisabled={work !== null}
                onChange={(next) => onAccess && void run("access", () => onAccess(next))}
              />
            )}
          </>
        )}
        {children}
        {fault && <Banner kind="bad">{fault}</Banner>}
        {link !== null && onStop && (
          <Button
            size="small"
            kind="danger"
            isBusy={work === "stop"}
            onClick={() => void run("stop", onStop)}
          >
            {say("share.stop")}
          </Button>
        )}
      </div>
    </Dialog>
  );
}
