import { cloneElement, type MouseEvent, type ReactElement, useRef, useState } from "react";

interface Given {
  trigger?: ReactElement<Record<string, unknown>> | undefined;
  isOpen?: boolean | undefined;
  onOpenChange?: ((isOpen: boolean) => void) | undefined;
}
/** Open or not, held by the app or here, and the button that opens it. */
export function useTrigger({ trigger, isOpen, onOpenChange }: Given) {
  const [own, setOwn] = useState(false);
  const opener = useRef<Element | null>(null);
  const isNow = isOpen ?? own;
  const change = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const click = trigger?.props.onClick as ((event: MouseEvent) => void) | undefined;
  const button =
    trigger &&
    cloneElement(trigger, {
      "aria-haspopup": "dialog",
      "aria-expanded": isNow,
      onClick: (event: MouseEvent) => {
        click?.(event);
        if (event.defaultPrevented) return;
        opener.current = event.currentTarget;
        change(!isNow);
      },
    });
  return { isOpen: isNow, change, button, opener: () => opener.current, at: opener };
}
