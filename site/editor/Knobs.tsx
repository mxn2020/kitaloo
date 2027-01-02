import type { ReactNode } from "react";
import { ColourField } from "kitaloo/colour-field";
import { Segments } from "kitaloo/segments";
import { Select } from "kitaloo/select";
import { Button } from "kitaloo/button";
import { Slider } from "kitaloo/slider";
import { brandTheme, type Pair, type PartLooks, type Theme, toLch } from "kitaloo/theme";
import { LETTERS } from "../fonts";
import { setTheme } from "../store";
import { useSay } from "../words";

const ACCENTS = [
  "#f4b61a",
  "#c22f3d",
  "#7a2fc4",
  "#1b3fc4",
  "#0b5468",
  "#1b7a4b",
  "#c8f03c",
  "#17212b",
];
const GROUNDS = [
  "#e6eaec",
  "#ffffff",
  "#cfe3ef",
  "#ffe3a3",
  "#f3d9de",
  "#dcebd9",
  "#20272b",
  "#123a7c",
];
const LINES = ["quiet", "clear", "ink"] as const;
const DEPTHS = ["flat", "soft", "hard", "plate"] as const;
const TEXTURES = ["none", "lines", "grid", "dots"] as const;
const LOOKS = {
  frame: ["side", "rail", "top", "page"],
  button: ["solid", "plate", "line", "text"],
  field: ["box", "fill", "line"],
  tabs: ["line", "box", "folder"],
  card: ["box", "fill", "bare"],
  table: ["lines", "grid", "zebra", "cards"],
  list: ["lines", "cards", "plain"],
  head: ["plain", "band", "centre"],
} as const satisfies Partial<Record<keyof PartLooks, readonly string[]>>;
const NAMES = {
  frame: "edit.frame",
  button: "edit.button",
  field: "edit.field",
  tabs: "edit.tabs",
  card: "edit.card",
  table: "edit.table",
  list: "edit.list",
  head: "edit.head",
} as const;

const shown = (pair: Pair, isDark: boolean) =>
  typeof pair === "string" ? pair : isDark ? pair.dark : pair.light;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="knobs">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
/** Every value of a theme, as something to push. Each move changes the whole page. */
export function Knobs({ theme, isDark }: { theme: Theme; isDark: boolean }) {
  const say = useSay();
  const { colour, type = {}, shape = {}, space = {}, motion = {}, looks = {} } = theme;
  const change = (more: Partial<Theme>) => setTheme({ ...theme, ...more });
  const setColour = (more: Partial<Theme["colour"]>) => change({ colour: { ...colour, ...more } });
  const setType = (more: Theme["type"]) => change({ type: { ...type, ...more } });
  const setShape = (more: Theme["shape"]) => change({ shape: { ...shape, ...more } });
  /** A new ground takes its paper and ink along; the old ones belonged to the old ground. */
  const setGround = (hex: string) => {
    const { accent, good, warn, bad } = colour;
    const main = typeof accent === "string" ? accent : shown(accent, toLch(hex).l < 0.5);
    change({
      colour: {
        accent: main,
        ground: hex,
        ...(good ? { good } : {}),
        ...(warn ? { warn } : {}),
        ...(bad ? { bad } : {}),
      },
    });
  };
  /** From the colour and the letters alone; everything else is worked out. */
  const byBrand = (voice: "calm" | "loud") =>
    brandTheme({
      name: theme.name,
      colour: shown(colour.accent, isDark),
      voice,
      ...(type.body ? { font: type.body } : {}),
      ...(type.head ? { headFont: type.head } : {}),
    });
  const px = (value: number) => `${Math.round(value)} px`;
  const corner = Math.min(shape.corner ?? 6, 32);
  return (
    <>
      <Group title={say("edit.colour")}>
        <ColourField
          label={say("edit.accent")}
          value={shown(colour.accent, isDark)}
          swatches={ACCENTS}
          onChange={(accent) => setColour({ accent })}
        />
        <ColourField
          label={say("edit.ground")}
          value={shown(colour.ground, isDark)}
          swatches={GROUNDS}
          onChange={setGround}
        />
      </Group>
      <Group title={say("edit.letters")}>
        <div className="row">
          {(["calm", "loud"] as const).map((voice) => (
            <Button key={voice} size="small" onClick={() => setTheme(byBrand(voice))}>
              {say(`edit.${voice}`)}
            </Button>
          ))}
        </div>
        <p className="editor-read">{say("edit.brand")}</p>
        <Select
          label={say("edit.letters")}
          isLabelHidden
          options={LETTERS.map((one) => ({ value: one.name, label: one.name }))}
          value={
            LETTERS.find(
              (one) =>
                type.body?.startsWith(one.body.split(",")[0] ?? "-") &&
                Boolean(one.head) === Boolean(type.head),
            )?.name ?? null
          }
          onChange={(name) => {
            const letters = LETTERS.find((one) => one.name === name);
            if (!letters) return;
            const { head: _old, ...rest } = type;
            change({
              type: {
                ...rest,
                body: letters.body,
                ...(letters.head ? { head: letters.head } : {}),
              },
            });
          }}
        />
        <Slider
          label={say("edit.size")}
          min={12}
          max={20}
          value={type.size ?? 16}
          say={px}
          onChange={(size) => setType({ size })}
        />
        <Slider
          label={say("edit.scale")}
          min={1.05}
          max={1.5}
          step={0.01}
          value={type.scale ?? 1.2}
          say={(v) => `× ${v.toFixed(2)}`}
          onChange={(scale) => setType({ scale })}
        />
        <Slider
          label={say("edit.weight")}
          min={300}
          max={900}
          step={50}
          value={type.headWeight ?? 700}
          onChange={(headWeight) => setType({ headWeight })}
        />
      </Group>
      <Group title={say("edit.shape")}>
        <Slider
          label={say("edit.corner")}
          min={0}
          max={32}
          value={corner}
          say={px}
          onChange={(value) =>
            setShape({ corner: value >= 32 ? 999 : value, cornerBox: Math.min(30, value * 1.4) })
          }
        />
        <Slider
          label={say("edit.border")}
          min={0}
          max={4}
          value={shape.border ?? 1}
          say={px}
          onChange={(border) => setShape({ border })}
        />
        <Segments
          label={say("edit.lines")}
          isWide
          value={shape.lines ?? "clear"}
          options={LINES.map((value) => ({
            value,
            label: say(`edit.lines.${value}`),
          }))}
          onChange={(lines) => setShape({ lines })}
        />
        <Segments
          label={say("edit.depth")}
          isWide
          value={theme.depth ?? "soft"}
          options={DEPTHS.map((value) => ({
            value,
            label: say(`edit.depth.${value}`),
          }))}
          onChange={(depth) => change({ depth })}
        />
        <Segments
          label={say("edit.texture")}
          isWide
          value={theme.texture ?? "none"}
          options={TEXTURES.map((value) => ({ value, label: say(`edit.texture.${value}`) }))}
          onChange={(texture) => change({ texture })}
        />
      </Group>
      <Group title={say("edit.room")}>
        <Slider
          label={say("edit.unit")}
          min={2}
          max={7}
          step={0.5}
          value={space.unit ?? 4}
          say={(v) => `${v} px`}
          onChange={(unit) => change({ space: { ...space, unit } })}
        />
        <Slider
          label={say("edit.control")}
          min={26}
          max={60}
          value={space.control ?? 40}
          say={px}
          onChange={(control) => change({ space: { ...space, control } })}
        />
        <Slider
          label={say("edit.speed")}
          min={0}
          max={3}
          step={0.1}
          value={motion.speed ?? 1}
          say={(v) => (v === 0 ? say("edit.still") : `× ${v.toFixed(1)}`)}
          onChange={(speed) => change({ motion: { ...motion, speed } })}
        />
      </Group>
      <Group title={say("edit.drawn")}>
        <div className="knobs-pairs">
          {(Object.keys(LOOKS) as (keyof typeof LOOKS)[]).map((part) => (
            <Select
              key={part}
              label={say(NAMES[part])}
              options={LOOKS[part].map((value) => ({ value, label: value }))}
              value={looks[part] ?? LOOKS[part][0]}
              onChange={(value) => change({ looks: { ...looks, [part]: value } })}
            />
          ))}
        </div>
      </Group>
    </>
  );
}
