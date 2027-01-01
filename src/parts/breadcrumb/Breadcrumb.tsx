import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconChevronRight } from "../icon/icons";

export interface Crumb {
  label: ReactNode;
  /** The last place, where one is, needs none. */
  href?: string;
}
export interface BreadcrumbProps {
  places: readonly Crumb[];
  /** From so many places on, the middle ones hide behind three dots. Default 5. */
  foldAt?: number;
  className?: string;
  pieces?: Pieces<"root" | "place">;
}
/**
 * The way from the start to here. On narrow screens it wraps and never pushes the page wider.
 *
 * @example
 * <Breadcrumb places={[{ label: "Projects", href: "/" }, { label: "Harbour", href: "/harbour" }, { label: "Budget" }]} />
 */
export function Breadcrumb({ places, foldAt = 5, className, pieces }: BreadcrumbProps) {
  const say = useWords(enParts);
  const [isOpen, setIsOpen] = useState(false);
  const isFolded = !isOpen && places.length >= foldAt;
  const shown = isFolded ? [...places.slice(0, 1), null, ...places.slice(-2)] : places;
  return (
    <Bit
      as="nav"
      k="breadcrumb"
      aria-label={say("crumbs.label")}
      className={className}
      piece={pieces?.root}
    >
      <ol>
        {shown.map((place, i) => (
          <li key={i}>
            {i > 0 && <IconChevronRight size="1em" />}
            {place === null ? (
              <button
                type="button"
                aria-label={say("crumbs.hidden")}
                onClick={() => setIsOpen(true)}
              >
                …
              </button>
            ) : i === shown.length - 1 || !place.href ? (
              <Bit as="span" k="breadcrumb-place" aria-current="page" piece={pieces?.place}>
                {place.label}
              </Bit>
            ) : (
              <Bit as="a" k="breadcrumb-place" href={place.href} piece={pieces?.place}>
                {place.label}
              </Bit>
            )}
          </li>
        ))}
      </ol>
    </Bit>
  );
}
