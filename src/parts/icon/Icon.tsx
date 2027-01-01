import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Width and height. Default: a little larger than the writing around it. */
  size?: number | string;
  /** Says what it means when no words stand beside it. Left out, screen readers skip it. */
  label?: string;
}
/**
 * Makes an icon from what goes into a 24 by 24 box. Stroke width and line ends come from the theme, so the same icon
 * looks drafted in one app and friendly in the next.
 *
 * @example
 * const IconLeaf = drawIcon(<path d="M5 19C5 9 10 5 20 4c0 10-4 15-13 15M5 21c1-5 4-8 9-10" />);
 */
export function drawIcon(inside: ReactNode, turns = false) {
  return function Icon({ size = "1.25em", label, ...rest }: IconProps) {
    return (
      <svg
        data-k="icon"
        data-turns={turns || undefined}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        {...rest}
      >
        {inside}
      </svg>
    );
  };
}
