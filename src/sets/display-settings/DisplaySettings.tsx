import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { Button } from "../../parts/button/Button";
import { IconHalf, IconMoon, IconSun } from "../../parts/icon/icons";
import { Segments } from "../../parts/segments/Segments";
import { Slider } from "../../parts/slider/Slider";
import { Switch } from "../../parts/switch/Switch";
import type { Mode } from "../../theme/types";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";
import { type Display, LETTERS, USUAL } from "./useDisplay";

export interface DisplaySettingsProps {
  value: Display;
  onChange: (value: Display) => void;
  className?: string;
  pieces?: Pieces<"root">;
}
/**
 * How somebody wants to read: light or dark, larger letters, less movement. Changes count at once and stay on this
 * device. Put it into a `Popover` or on the settings page, with `useDisplay` behind it.
 *
 * @example
 * <DisplaySettings value={display} onChange={setDisplay} />
 */
export function DisplaySettings({ value, onChange, className, pieces }: DisplaySettingsProps) {
  const say = useWords(enSite);
  const { language } = useKit();
  const { mode, letters, isStill } = value;
  const isUsual = mode === USUAL.mode && letters === USUAL.letters && !isStill;
  const percent = (part: number) => part.toLocaleString(language, { style: "percent" });
  return (
    <Bit k="display-settings" className={className} piece={pieces?.root}>
      <Segments<Mode>
        label={say("view.mode")}
        isWide
        value={mode}
        onChange={(next) => onChange({ ...value, mode: next })}
        options={[
          { value: "light", label: say("view.light"), icon: <IconSun /> },
          { value: "dark", label: say("view.dark"), icon: <IconMoon /> },
          { value: "system", label: say("view.system"), icon: <IconHalf /> },
        ]}
      />
      <Slider
        label={say("view.letters")}
        value={letters}
        min={LETTERS.least}
        max={LETTERS.most}
        step={0.05}
        say={percent}
        onChange={(next) => onChange({ ...value, letters: Math.round(next * 100) / 100 })}
      />
      <Switch
        label={say("view.still")}
        hint={say("view.still.hint")}
        value={isStill}
        onChange={(next) => onChange({ ...value, isStill: next })}
      />
      <Button size="small" kind="quiet" disabled={isUsual} onClick={() => onChange(USUAL)}>
        {say("view.back")}
      </Button>
    </Bit>
  );
}
