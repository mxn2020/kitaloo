import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose, IconDone, IconInfo, IconWarning, IconWrong } from "../icon/icons";

export interface BannerProps {
  kind?: "info" | "good" | "warn" | "bad";
  title?: ReactNode;
  children?: ReactNode;
  /** Buttons or links that help. */
  actions?: ReactNode;
  /** With it a cross appears. */
  onClose?: () => void;
  className?: string;
  pieces?: Pieces<"root" | "title" | "text" | "actions">;
}
const ICONS = { info: IconInfo, good: IconDone, warn: IconWarning, bad: IconWrong } as const;
/**
 * A message that stays in the page: what is the matter and what one can do. For something that just happened take
 * `toast`.
 *
 * @example
 * <Banner kind="warn" title="Your card expires this month" actions={<Button size="small">New card</Button>}>Without a new one the plan ends on 31 March.</Banner>
 */
export function Banner({
  kind = "info",
  title,
  children,
  actions,
  onClose,
  className,
  pieces,
}: BannerProps) {
  const say = useWords(enParts);
  const Icon = ICONS[kind];
  return (
    <Bit
      k="banner"
      data-kind={kind}
      className={className}
      role={kind === "bad" ? "alert" : undefined}
      piece={pieces?.root}
    >
      <Icon label={say(`signal.${kind}`)} size="1.5em" />
      <div data-k="banner-body">
        {title && (
          <Bit as="strong" k="banner-title" piece={pieces?.title}>
            {title}
          </Bit>
        )}
        {children && (
          <Bit k="banner-text" piece={pieces?.text}>
            {children}
          </Bit>
        )}
        {actions && (
          <Bit k="banner-actions" piece={pieces?.actions}>
            {actions}
          </Bit>
        )}
      </div>
      {onClose && (
        <IconButton label={say("close")} size="small" look="solid" onClick={onClose}>
          <IconClose />
        </IconButton>
      )}
    </Bit>
  );
}
