import { type ReactNode, useEffect, useRef, useState } from "react";

/** Draws its content only once it comes near the window. */
export function Seen({ children, height = "6rem" }: { children: ReactNode; height?: string }) {
  const place = useRef<HTMLDivElement>(null);
  const [isSeen, setIsSeen] = useState(false);
  useEffect(() => {
    const one = place.current;
    if (!one || isSeen) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setIsSeen(true);
      },
      { rootMargin: "600px" },
    );
    watch.observe(one);
    return () => watch.disconnect();
  }, [isSeen]);
  return isSeen ? children : <div ref={place} style={{ minHeight: height, width: "100%" }} />;
}
