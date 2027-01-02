import { type ComponentType, StrictMode } from "react";
import { Kit } from "kitaloo/kit";
import { type LookName, looks } from "kitaloo/looks";
import { de } from "kitaloo/words/de";

export interface Shown {
  part: string;
  look: LookName;
  mode: "light" | "dark";
  language?: "en" | "de";
  /** 2: letters of twice the size. */
  letters?: number;
}
/** One example in its Kit; the same in the browser and on a server. */
export const drawn = ({ part, look, mode, language = "en" }: Shown, Example: ComponentType) => (
  <StrictMode>
    <Kit
      theme={looks[look]}
      mode={mode}
      language={language}
      words={language === "de" ? de : {}}
      style={{ minHeight: "100dvh" }}
    >
      <main style={{ padding: "1rem" }} data-part={part}>
        <Example />
      </main>
    </Kit>
  </StrictMode>
);
