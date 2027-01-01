import { Toast as Base } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { makePlace, useFirst } from "../../core/place";
import { useTopWindow } from "../../core/windows";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose, IconDone, IconInfo, IconWarning, IconWrong } from "../icon/icons";

export interface ToastOptions {
  /** A second line. */
  more?: ReactNode;
  kind?: "info" | "good" | "warn" | "bad";
  /** Takes it back. The word "Undo" comes along, and it stays long enough to reach it. */
  onUndo?: () => void;
  /** Another button: its words and what it does. */
  action?: { label: string; onChoose: () => void };
  /** Milliseconds; 0 keeps it until it is closed. Problems stay by themselves. */
  time?: number;
  /** The same key replaces a message in place of adding one. */
  key?: string;
}
interface Data {
  onUndo?: () => void;
  action?: ToastOptions["action"];
}
const manager = Base.createToastManager<Data>();
/**
 * Says briefly what happened. Call it from anywhere; `Toaster` must stand once in the app.
 *
 * @example
 * toast("Invoice deleted", { onUndo: () => restore(invoice) });
 */
export function toast(title: ReactNode, options: ToastOptions = {}): string {
  const { more, kind = "info", onUndo, action, time, key } = options;
  const wait = time ?? (kind === "bad" ? 0 : onUndo || action ? 9000 : 5000);
  return manager.add({
    ...(key ? { id: key } : {}),
    title,
    description: more,
    type: kind,
    timeout: wait,
    priority: kind === "bad" ? "high" : "low",
    data: { onUndo, action },
  });
}
/** Takes a message away before its time. */
export const closeToast = (key: string): void => manager.close(key);

export interface ToasterProps {
  /** At most so many at once. */
  most?: number;
  pieces?: Pieces<"area" | "toast">;
}
/** Messages must not show twice when a page brings a second `Toaster`. */
const place = makePlace();
/**
 * The place where short messages appear; once in the app, near the end. Of several, the first one shows them.
 *
 * @example
 * <Toaster />
 */
export function Toaster({ most = 3, pieces }: ToasterProps) {
  const top = useTopWindow();
  const portal = usePortal();
  if (!useFirst(place)) return null;
  return (
    <Base.Provider toastManager={manager} limit={most}>
      <Base.Portal container={top ?? portal}>
        <List pieces={pieces} />
      </Base.Portal>
    </Base.Provider>
  );
}
const ICONS = { info: IconInfo, good: IconDone, warn: IconWarning, bad: IconWrong } as const;
function List({ pieces }: Pick<ToasterProps, "pieces">) {
  const say = useWords(enParts);
  const { toasts } = Base.useToastManager<Data>();
  return (
    <Base.Viewport {...bit("toaster", pieces?.area)} aria-label={say("toast.area")}>
      {toasts.map((one) => {
        const kind = (one.type ?? "info") as keyof typeof ICONS;
        const Icon = ICONS[kind] ?? IconInfo;
        const act = one.data?.onUndo
          ? { label: say("toast.undo"), onChoose: one.data.onUndo }
          : one.data?.action;
        return (
          <Base.Root
            key={one.id}
            toast={one}
            swipeDirection={["down", "right", "left"]}
            {...bit("toast", pieces?.toast)}
            data-kind={kind}
          >
            <Base.Content data-k="toast-content">
              <Icon />
              <div data-k="toast-text">
                <Base.Title data-k="toast-title" render={<strong />} />
                <Base.Description data-k="toast-more" render={<div />} />
              </div>
              {act && (
                <Base.Action
                  data-k="toast-action"
                  onClick={() => {
                    act.onChoose();
                    manager.close(one.id);
                  }}
                >
                  {act.label}
                </Base.Action>
              )}
              <Base.Close
                render={
                  <IconButton label={say("close")} size="small" look="solid">
                    <IconClose />
                  </IconButton>
                }
              />
            </Base.Content>
          </Base.Root>
        );
      })}
    </Base.Viewport>
  );
}
