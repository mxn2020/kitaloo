import { CommandPalette, type Command } from "kitaloo/command-palette";
import { IconBook, IconGrid, IconInfo, IconPaint, IconPart } from "kitaloo/icon";
import { type LookName, looks } from "kitaloo/looks";
import { ALSO } from "../also";
import { partInfos } from "../what";
import { PAGES } from "../routes";
import { go, setLook, useSite } from "../store";
import { useSay } from "../words";
import { GUIDE } from "../words/guide";
import { HELP } from "../words/help";
import { LAW } from "../words/law";
import { setFinding, useFinder } from "./open";

/** Everything on this site, a few letters away: parts by name and by what they do, pages, questions, looks. */
export default function Finder() {
  const say = useSay();
  const { language } = useSite();
  const { isOpen, words } = useFinder();
  const names: Readonly<Record<string, string>> = {
    "/": say("nav.home"),
    "/parts": say("nav.parts"),
    "/looks": say("nav.looks"),
    "/guide": say("nav.guide"),
    "/example": say("example.title"),
    "/assistant": say("nav.assistant"),
    "/help": say("nav.help"),
    "/changes": say("nav.changes"),
    "/privacy": LAW[language].privacy.title,
    "/legal": LAW[language].legal.title,
  };
  const commands: Command[] = [
    ...PAGES.map((one) => ({
      id: `page${one.path}`,
      label: names[one.path] ?? one.title,
      hint: `${one.title} ${one.what}`,
      group: say("find.pages"),
      icon: <IconGrid />,
      onChoose: () => go(one.path),
    })),
    ...partInfos.map((one) => ({
      id: `part/${one.name}`,
      label: one.title,
      hint: `${one.name} ${ALSO[one.name] ?? ""} ${one.what}`,
      group: say(`level.${one.level}`),
      icon: <IconPart />,
      onChoose: () => go(`/parts/${one.name}`),
    })),
    ...GUIDE[language].steps.map((one) => ({
      id: `guide/${one.id}`,
      label: one.title,
      hint: one.text,
      group: say("find.guide"),
      icon: <IconBook />,
      onChoose: () => go(`/guide#${one.id}`),
    })),
    ...HELP[language].items.map((one) => ({
      id: `help/${one.id}`,
      label: one.question,
      hint: one.answer,
      group: say("find.questions"),
      icon: <IconInfo />,
      onChoose: () => go(`/help#${one.id}`),
    })),
    ...(Object.keys(looks) as LookName[]).map((name) => ({
      id: `look/${name}`,
      label: looks[name].name,
      group: say("find.looks"),
      icon: <IconPaint />,
      onChoose: () => setLook(name),
    })),
  ];
  return (
    <CommandPalette
      commands={commands}
      isOpen={isOpen}
      onOpenChange={setFinding}
      openKeys={null}
      start={words}
      rememberAs="site"
      placeholder={say("find.what")}
    />
  );
}
