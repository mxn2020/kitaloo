import type { ReactNode } from "react";
import { AvatarStack } from "kitaloo/avatar";
import { Badge } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { Checkbox } from "kitaloo/checkbox";
import { DateField } from "kitaloo/date-field";
import { IconSend } from "kitaloo/icon";
import { useKit } from "kitaloo/kit";
import { Kbd } from "kitaloo/kbd";
import { Rating } from "kitaloo/rating";
import { Ring } from "kitaloo/ring";
import { Segments } from "kitaloo/segments";
import { Select } from "kitaloo/select";
import { Slider } from "kitaloo/slider";
import { Stepper } from "kitaloo/stepper";
import { Switch } from "kitaloo/switch";
import { partList } from "../parts";
import { RUNNER } from "./runner-words";

/** Live parts still on their frame, like in a model kit; each tag says what a part weighs and leads to its page. */
export function Runner() {
  const { language } = useKit();
  const w = RUNNER[language as keyof typeof RUNNER] ?? RUNNER.en;
  const cells: readonly (readonly [name: string, part: ReactNode, size?: string])[] = [
    [
      "button",
      <Button kind="main" size="big" icon={<IconSend />}>
        {w.send}
      </Button>,
    ],
    ["switch", <Switch label={w.night} start />],
    [
      "slider",
      <Slider
        label={w.pressure}
        min={2}
        max={8}
        step={0.1}
        start={4.5}
        say={(v) => `${v.toLocaleString(language)} bar`}
      />,
      "wide",
    ],
    [
      "ring",
      <Ring label={w.lessons} value={7} max={12} size="5.5rem">
        7/12
      </Ring>,
      "tall",
    ],
    ["date-field", <DateField label={w.bring} start="2027-03-09" />],
    [
      "segments",
      <Segments
        label={w.span}
        options={[
          { value: "day", label: w.day },
          { value: "week", label: w.week },
          { value: "month", label: w.month },
        ]}
        start="week"
      />,
      "wide",
    ],
    [
      "badge",
      <span className="row">
        <Badge kind="good">{w.paid}</Badge>
        <Badge kind="warn">{w.due}</Badge>
      </span>,
    ],
    ["stepper", <Stepper label={w.guests} start={2} min={1} max={12} />],
    [
      "select",
      <Select
        label={w.how}
        start="bike"
        options={[
          { value: "pick", label: w.pick },
          { value: "bike", label: w.cargo },
          { value: "post", label: w.post },
        ]}
      />,
    ],
    ["rating", <Rating label={w.how2} start={4} />],
    [
      "avatar",
      <AvatarStack
        most={4}
        people={[
          "Karl Drais",
          "Annie Londonderry",
          "Kittie Knox",
          "Major Taylor",
          "Pierre Michaux",
        ].map((name) => ({ name }))}
      />,
    ],
    ["checkbox", <Checkbox label={w.keep} start />],
    ["kbd", <Kbd keys="mod+k" />],
  ];
  return (
    <div className="runner">
      {cells.map(([name, part, size]) => {
        const number = partList.findIndex((one) => one.name === name) + 1;
        const info = partList[number - 1];
        const weight = info ? info.size.js + info.size.css : 0;
        return (
          <div key={name} className="runner-cell" data-size={size}>
            <a className="runner-tag" href={`/parts/${name}`}>
              <b>{number}</b>
              <span>{info?.title}</span>
              <small>{weight.toLocaleString(language, { maximumFractionDigits: 1 })} kB</small>
            </a>
            <div className="runner-part">{part}</div>
          </div>
        );
      })}
    </div>
  );
}
