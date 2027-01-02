import { useEffect } from "react";
import { Kit } from "kitaloo/kit";
import { type LookName, looks } from "kitaloo/looks";
import { loadFonts } from "../fonts";

interface LookRowProps {
  label: string;
  value: LookName | null;
  onChange: (name: LookName) => void;
}
/** The eight looks to choose from, each name written in its own look. */
export function LookRow({ label, value, onChange }: LookRowProps) {
  useEffect(() => {
    // Eight fonts for eight words: after everything else, and not where somebody counts every byte.
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;
    const load = () => Object.values(looks).forEach(loadFonts);
    const timer = setTimeout(load, document.readyState === "complete" ? 0 : 1200);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="look-row" role="group" aria-label={label}>
      {(Object.keys(looks) as LookName[]).map((name) => (
        <Kit key={name} theme={looks[name]} className="look-chip-kit">
          <button
            type="button"
            className="look-chip"
            aria-pressed={name === value}
            onClick={() => onChange(name)}
          >
            <i aria-hidden="true" />
            {looks[name].name}
          </button>
        </Kit>
      ))}
    </div>
  );
}
