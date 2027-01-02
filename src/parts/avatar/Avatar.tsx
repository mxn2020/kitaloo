import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";

export interface AvatarProps {
  /** The person or thing; gives the letters, the colour and the words for screen readers. */
  name: string;
  src?: string;
  /** Any CSS length. */
  size?: string;
  /** A name stands beside it: then it is not read twice. */
  isQuiet?: boolean;
  /** A small mark at the lower corner, for instance "online". */
  mark?: ReactNode;
  className?: string;
  pieces?: Pieces<"root">;
}
/** One or two letters, from the first and the last word. */
function lettersOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = [...(words[0] ?? "")][0] ?? "?";
  const last = words.length > 1 ? ([...(words.at(-1) ?? "")][0] ?? "") : "";
  return (first + last).toLocaleUpperCase();
}
/** How far from the hue of the accent: a family of colours and not the whole rainbow. */
const hueOf = (name: string) =>
  ([...name].reduce((sum, one) => (sum * 31 + (one.codePointAt(0) ?? 0)) % 360, 7) % 7) * 25 - 75;
/**
 * A face, or letters in a colour that always belongs to the same name when there is no picture or it fails.
 *
 * @example
 * <Avatar name="Ada Lovelace" src="/ada.jpg" />
 */
export function Avatar({
  name,
  src,
  size = "2.25rem",
  isQuiet,
  mark,
  className,
  pieces,
}: AvatarProps) {
  const [broken, setBroken] = useState<string>();
  const words = isQuiet ? { "aria-hidden": true } : { role: "img", "aria-label": name };
  return (
    <Bit
      as="span"
      k="avatar"
      className={className}
      piece={pieces?.root}
      style={{ "--_size": size, "--_hue": hueOf(name) } as Record<string, string | number>}
      {...words}
    >
      {src && src !== broken ? (
        <img src={src} alt="" loading="lazy" onError={() => setBroken(src)} />
      ) : (
        <span>{lettersOf(name)}</span>
      )}
      {mark && <span data-k="avatar-mark">{mark}</span>}
    </Bit>
  );
}

export interface AvatarStackProps {
  people: readonly Pick<AvatarProps, "name" | "src">[];
  /** So many are shown; the rest is a number. */
  most?: number;
  size?: string;
  className?: string;
}
/**
 * Several people in little room.
 *
 * @example
 * <AvatarStack people={members} most={4} />
 */
export function AvatarStack({ people, most = 4, size = "2.25rem", className }: AvatarStackProps) {
  const say = useWords(enParts);
  const shown = people.length > most + 1 ? people.slice(0, most) : people;
  const rest = people.length - shown.length;
  return (
    <span
      data-k="avatar-stack"
      className={className}
      role="img"
      aria-label={[
        shown.map((one) => one.name).join(", "),
        rest ? say("avatar.more", { n: rest }) : "",
      ].join(" ")}
    >
      {shown.map((one) => (
        <Avatar key={one.name} {...one} size={size} isQuiet />
      ))}
      {rest > 0 && (
        <span data-k="avatar" data-rest="" style={{ "--_size": size } as Record<string, string>}>
          <span>+{rest}</span>
        </span>
      )}
    </span>
  );
}
