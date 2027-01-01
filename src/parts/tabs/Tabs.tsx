import { Tabs as Base } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";

export interface Tab {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  /** A number beside the label. */
  count?: number;
  /** What it shows. Leave it out when the app shows it elsewhere. */
  content?: ReactNode;
  isDisabled?: boolean;
}
export interface TabsProps {
  /** What the tabs are about, for screen readers. */
  label: string;
  tabs: readonly Tab[];
  value?: string;
  start?: string;
  onChange?: (value: string) => void;
  look?: PartLooks["tabs"];
  className?: string;
  pieces?: Pieces<"root" | "list" | "tab" | "panel">;
}
/**
 * Several views of the same thing in one place. On phones the row scrolls and the chosen tab comes into sight.
 *
 * @example
 * <Tabs label="Invoice" tabs={[{ value: "text", label: "Text", content: <Text /> }, { value: "log", label: "History", content: <Log /> }]} />
 */
export function Tabs({ label, tabs, value, start, onChange, look, className, pieces }: TabsProps) {
  const drawn = useLook("tabs", look, "line");
  return (
    <Base.Root
      {...bit("tabs", pieces?.root, className ? { className } : undefined)}
      data-look={drawn}
      value={value}
      defaultValue={start ?? (value === undefined ? tabs[0]?.value : undefined)}
      onValueChange={(next) => onChange?.(String(next))}
    >
      <Base.List {...bit("tabs-list", pieces?.list)} aria-label={label} activateOnFocus>
        {tabs.map((tab) => (
          <Base.Tab
            key={tab.value}
            {...bit("tab", pieces?.tab)}
            value={tab.value}
            disabled={tab.isDisabled}
            onFocus={(event) =>
              event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
            }
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && <span data-k="tab-count">{tab.count}</span>}
          </Base.Tab>
        ))}
        {drawn === "line" && <Base.Indicator data-k="tabs-mark" />}
      </Base.List>
      {tabs.map(
        (tab) =>
          tab.content !== undefined && (
            <Base.Panel key={tab.value} {...bit("tab-panel", pieces?.panel)} value={tab.value}>
              {tab.content}
            </Base.Panel>
          ),
      )}
    </Base.Root>
  );
}
