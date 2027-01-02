import type { ComponentPropsWithRef, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";

export interface TextProps extends Omit<ComponentPropsWithRef<"p">, "ref"> {
  /** normal · lead: larger, under a title · small: a note beside or below something */
  size?: "normal" | "lead" | "small";
  /** quiet: less important · good, warn and bad: what it is about */
  tone?: "ink" | "quiet" | "good" | "warn" | "bad";
  isStrong?: boolean;
  as?: "p" | "span" | "div" | "strong" | "small" | "label" | "figcaption";
  pieces?: Pieces<"root">;
}
/**
 * Words in the letters and colours of the theme. Lines stay short enough to read, and long words break before they
 * leave the page. For titles there is `Title`.
 *
 * @example
 * <Text size="small" tone="quiet">Only you can see this.</Text>
 */
export function Text({
  size = "normal",
  tone = "ink",
  isStrong,
  as = "p",
  pieces,
  ...rest
}: TextProps) {
  return (
    <Bit
      {...rest}
      as={as as "p"}
      k="text"
      data-size={size}
      data-tone={tone}
      data-strong={isStrong || undefined}
      piece={pieces?.root}
    />
  );
}
export interface TitleProps extends Omit<ComponentPropsWithRef<"h2">, "ref"> {
  /** Its place in the page, for screen readers and search engines. Default 2. */
  level?: 1 | 2 | 3 | 4;
  /** How large it is drawn. Default: as its level. */
  size?: 1 | 2 | 3 | 4;
  children: ReactNode;
  pieces?: Pieces<"root">;
}
/**
 * The title of a part of a page. The page itself begins with `PageHead`.
 *
 * @example
 * <Title level={2}>This week</Title>
 */
export function Title({ level = 2, size = level, children, style, pieces, ...rest }: TitleProps) {
  return (
    <Bit
      {...rest}
      as={`h${level}`}
      k="title"
      data-size={size}
      style={{ ...fit(children), ...style }}
      piece={pieces?.root}
    >
      {children}
    </Bit>
  );
}
