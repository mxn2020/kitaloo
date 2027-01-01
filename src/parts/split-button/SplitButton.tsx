import { Button, type ButtonProps } from "../button/Button";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconChevronDown } from "../icon/icons";
import { IconButton } from "../icon-button/IconButton";
import { Menu } from "../menu/Menu";
import type { MenuItem } from "../menu/items";

export interface SplitButtonProps extends Omit<ButtonProps, "isWide" | "after" | "href" | "as"> {
  /** The other ways to do it. */
  items: readonly MenuItem[];
  /** What the small button says to screen readers. Default "More". */
  moreLabel?: string;
}
/**
 * The usual way in one press, its relatives in a menu beside it: "Save" and "Save as draft".
 *
 * @example
 * <SplitButton kind="main" onClick={publish} items={[{ label: "Publish tomorrow", onChoose: later }]}>Publish</SplitButton>
 */
export function SplitButton({ items, moreLabel, className, ...button }: SplitButtonProps) {
  const say = useWords(enParts);
  const { kind, look, size } = button;
  return (
    <span data-k="split-button" className={className}>
      <Button {...button} />
      <Menu
        align="end"
        items={items}
        trigger={
          <IconButton label={moreLabel ?? say("more")} {...{ look, size }} kind={kind ?? "plain"}>
            <IconChevronDown />
          </IconButton>
        }
      />
    </span>
  );
}
