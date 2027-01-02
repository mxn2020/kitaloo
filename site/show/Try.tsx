import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { Kit } from "kitaloo/kit";
import { Segments } from "kitaloo/segments";
import { Select } from "kitaloo/select";
import { useSite } from "../store";
import { useSay } from "../words";
import "../more.css";

type Words = Readonly<Record<string, string>>;
const LOAD: Readonly<Record<string, { name: string; load: () => Promise<Words> }>> = {
  en: { name: "English", load: async () => ({}) },
  de: { name: "Deutsch", load: async () => (await import("kitaloo/words/de")).de },
  nl: { name: "Nederlands", load: async () => (await import("kitaloo/words/nl")).nl },
  fr: { name: "Français", load: async () => (await import("kitaloo/words/fr")).fr },
  es: { name: "Español", load: async () => (await import("kitaloo/words/es")).es },
  it: { name: "Italiano", load: async () => (await import("kitaloo/words/it")).it },
  pt: { name: "Português", load: async () => (await import("kitaloo/words/pt")).pt },
  ar: { name: "العربية", load: async () => (await import("kitaloo/words/ar")).ar },
};
const OPTIONS = Object.entries(LOAD).map(([value, { name }]) => ({ value, label: name }));

interface TryProps {
  /** Around the example: its frame, and the values typed below. */
  stage: { className: string; style: CSSProperties; isFull: boolean; level: string };
  children: ReactNode;
}
/** The example, with its words in another language, from right to left, or as narrow as a phone. */
export function Try({ stage, children }: TryProps) {
  const say = useSay();
  const site = useSite();
  const [language, setLanguage] = useState<string>(site.language);
  const [words, setWords] = useState<Words>();
  const [side, setSide] = useState<"ltr" | "rtl">("ltr");
  const [width, setWidth] = useState<"full" | "phone">("full");
  useEffect(() => {
    setLanguage(site.language);
  }, [site.language]);
  useEffect(() => {
    let isOver = false;
    LOAD[language]
      ?.load()
      // English lies under every language, so words of the site's language must be covered too.
      .then(async (found) => {
        const { en } = await import("kitaloo/words/en");
        if (!isOver) setWords({ ...en, ...found });
      })
      .catch(() => undefined);
    return () => {
      isOver = true;
    };
  }, [language]);
  return (
    <div className="try">
      <div className="try-bar" role="group" aria-label={say("try.title")}>
        <Select
          label={say("try.language")}
          options={OPTIONS}
          value={language}
          onChange={(next) => {
            setLanguage(next);
            setSide(next === "ar" ? "rtl" : "ltr");
          }}
        />
        <Segments
          label={say("try.side")}
          value={side}
          onChange={setSide}
          options={[
            { value: "ltr", label: say("try.ltr") },
            { value: "rtl", label: say("try.rtl") },
          ]}
        />
        <Segments
          label={say("try.width")}
          value={width}
          onChange={setWidth}
          options={[
            { value: "full", label: say("try.full") },
            { value: "phone", label: say("try.phone") },
          ]}
        />
      </div>
      <Kit className="try-kit" language={language} words={words} direction={side}>
        <div
          className={stage.className}
          data-full={stage.isFull || undefined}
          data-level={stage.level}
          data-width={width}
          style={stage.style}
        >
          {children}
        </div>
      </Kit>
    </div>
  );
}
