import { Accordion as Base } from "@base-ui/react/accordion";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { IconPlus } from "../icon/icons";

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  isDisabled?: boolean;
}
export interface AccordionProps {
  items: readonly AccordionItem[];
  /** Which are open at the start. */
  start?: readonly string[];
  value?: readonly string[];
  onChange?: (open: readonly string[]) => void;
  /** Several may be open at once. Default yes: people compare. */
  isSingle?: boolean;
  /** Level of the titles in the page. Default 3. */
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "item" | "title" | "content">;
}
/**
 * Titles that open to what they promise: questions and answers, rare settings. The browser's search finds closed text
 * too and opens it.
 *
 * @example
 * <Accordion items={[{ value: "pay", title: "How can I pay?", content: "By card or bank transfer." }]} />
 */
export function Accordion({
  items,
  start,
  value,
  onChange,
  isSingle,
  level = 3,
  className,
  pieces,
}: AccordionProps) {
  const Title = `h${level}` as const;
  return (
    <Base.Root
      {...bit("accordion", pieces?.root, className ? { className } : undefined)}
      value={value ? [...value] : undefined}
      defaultValue={start ? [...start] : undefined}
      onValueChange={(open) => onChange?.(open as string[])}
      multiple={!isSingle}
      hiddenUntilFound
    >
      {items.map((one) => (
        <Base.Item
          key={one.value}
          {...bit("accordion-item", pieces?.item)}
          value={one.value}
          disabled={one.isDisabled}
        >
          <Base.Header data-k="accordion-head" render={<Title />}>
            <Base.Trigger {...bit("accordion-title", pieces?.title)}>
              <span>{one.title}</span>
              <IconPlus />
            </Base.Trigger>
          </Base.Header>
          <Base.Panel {...bit("accordion-panel", pieces?.content)}>
            <div data-k="accordion-content">{one.content}</div>
          </Base.Panel>
        </Base.Item>
      ))}
    </Base.Root>
  );
}
