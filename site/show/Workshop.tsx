import { useState } from "react";
import { AppFrame } from "kitaloo/app-frame";
import { ApprovalCard, type Decision } from "kitaloo/approval-card";
import { Avatar } from "kitaloo/avatar";
import { Badge, type BadgeProps } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { Card } from "kitaloo/card";
import { type Column, DataTable } from "kitaloo/data-table";
import {
  IconCalendar,
  IconCard,
  IconHome,
  IconPart,
  IconPlus,
  IconSettings,
  IconUser,
} from "kitaloo/icon";
import { useKit } from "kitaloo/kit";
import { PageHead } from "kitaloo/page-head";
import { sayMoney } from "kitaloo/plan-cards";
import { Progress } from "kitaloo/progress";
import { SearchField } from "kitaloo/search-field";
import { Tabs } from "kitaloo/tabs";
import { toast } from "kitaloo/toast";
import { WORKSHOP, type WorkshopWords } from "./workshop-words";

type State = "waits" | "bench" | "done" | "late";
interface Repair {
  id: string;
  who: string;
  bike: keyof WorkshopWords;
  state: State;
  day: Date;
  cents: number;
  isPast?: boolean;
}
const KINDS: Readonly<Record<State, BadgeProps["kind"]>> = {
  waits: "warn",
  bench: "accent",
  done: "good",
  late: "bad",
};
const at = (day: number) => new Date(2027, 2, day);
const START: readonly Repair[] = [
  { id: "2041", who: "Karl Drais", bike: "city", state: "bench", day: at(9), cents: 6400 },
  { id: "2042", who: "Annie Londonderry", bike: "race", state: "waits", day: at(11), cents: 21850 },
  { id: "2043", who: "Kittie Knox", bike: "cargo", state: "late", day: at(4), cents: 104000 },
  { id: "2044", who: "Major Taylor", bike: "folding", state: "done", day: at(8), cents: 3500 },
  { id: "2045", who: "Alfonsina Strada", bike: "race", state: "waits", day: at(12), cents: 18900 },
  { id: "2046", who: "Pierre Michaux", bike: "kid", state: "done", day: at(8), cents: 2750 },
  {
    id: "2039",
    who: "Marshall Bikes",
    bike: "cargo",
    state: "done",
    day: at(1),
    cents: 7800,
    isPast: true,
  },
];
/** One screen of a bicycle workshop. It has no CSS of its own: what it looks like is the theme alone. */
export function Workshop() {
  const { language } = useKit();
  const w = WORKSHOP[language as keyof typeof WORKSHOP] ?? WORKSHOP.en;
  const [repairs, setRepairs] = useState(START);
  const [words, setWords] = useState("");
  const [tab, setTab] = useState("open");
  const [asked, setAsked] = useState<"waiting" | Decision>("waiting");
  const columns: readonly Column<Repair>[] = [
    { key: "who", label: w.customer, get: (one) => one.who },
    { key: "bike", label: w.bike, get: (one) => w[one.bike] },
    {
      key: "state",
      label: w.state,
      get: (one) => w[one.state],
      show: (one) => <Badge kind={KINDS[one.state]}>{w[one.state]}</Badge>,
    },
    {
      key: "day",
      label: w.day,
      get: (one) => one.day,
      show: (one) => one.day.toLocaleDateString(language, { day: "numeric", month: "short" }),
      weight: "less",
    },
    {
      key: "price",
      label: w.price,
      align: "end",
      get: (one) => one.cents / 100,
      show: (one) => sayMoney(one.cents, "EUR", language),
    },
  ];
  const inTab = (one: Repair, which: string) =>
    which === "past" ? one.isPast : !one.isPast && (which === "ready") === (one.state === "done");
  const rows = repairs.filter(
    (one) =>
      inTab(one, tab) && `${one.who} ${w[one.bike]}`.toLowerCase().includes(words.toLowerCase()),
  );
  const hand = (chosen: readonly Repair[]) => {
    setRepairs(
      repairs.map((one) => (chosen.includes(one) ? { ...one, state: "done", isPast: true } : one)),
    );
    toast(w.handed.replace("{n}", String(chosen.length)), { onUndo: () => setRepairs(repairs) });
  };
  const table = (
    <DataTable
      label={w.repairs}
      rows={rows}
      columns={columns}
      idOf={(one) => one.id}
      empty={w.empty}
      actions={(one) => [
        { label: w.call, onChoose: () => toast(`${w.call}: ${one.who}`) },
        { label: w.label, onChoose: () => toast(`${w.label}: ${one.id}`) },
      ]}
      bulk={(chosen, done) => (
        <Button
          size="small"
          kind="main"
          onClick={() => {
            hand(chosen);
            done();
          }}
        >
          {w.hand}
        </Button>
      )}
    />
  );
  const count = (which: string) => repairs.filter((one) => inTab(one, which)).length;
  const places = [
    { id: "repairs", label: w.repairs, href: "#", icon: <IconHome />, count: 4 },
    { id: "calendar", label: w.calendar, href: "#", icon: <IconCalendar /> },
    { id: "customers", label: w.customers, href: "#", icon: <IconUser /> },
    { id: "stock", label: w.stock, href: "#", icon: <IconPart /> },
    { id: "bills", label: w.bills, href: "#", icon: <IconCard /> },
    { id: "settings", label: w.settings, href: "#", icon: <IconSettings />, isLast: true },
  ];
  return (
    <AppFrame
      brand={w.brand}
      homeHref="#"
      places={places}
      here="repairs"
      onGo={() => undefined}
      tools={<Avatar name="Marie Rousseau" />}
    >
      <div className="workshop">
        <PageHead
          level={2}
          title={w.repairs}
          lead={w.lead}
          actions={
            <>
              <Button>{w.plan}</Button>
              <Button kind="main" icon={<IconPlus />} onClick={() => toast(w.took)}>
                {w.take}
              </Button>
            </>
          }
        />
        <div className="workshop-sides">
          <div className="workshop-list">
            <SearchField value={words} onChange={setWords} />
            <Tabs
              label={w.repairs}
              value={tab}
              onChange={setTab}
              tabs={[
                { value: "open", label: w.open, count: count("open") },
                { value: "ready", label: w.ready, count: count("ready") },
                { value: "past", label: w.past },
              ].map((one) => ({ ...one, content: table }))}
            />
          </div>
          <div className="workshop-beside">
            <ApprovalCard
              title={w.ask}
              from={{ name: w.who }}
              approveLabel={w.order}
              canChange={false}
              state={asked}
              onDecide={setAsked}
              facts={[
                [w.cost, sayMoney(8640, "EUR", language)],
                [w.arrives, w.thursday],
              ]}
            >
              <span>{w.reason}</span>
            </ApprovalCard>
            <Card title={w.benches} level={3}>
              <Progress
                label={w.hours}
                value={19}
                max={24}
                say={w.say.replace("{n}", "19").replace("{all}", "24")}
              />
            </Card>
          </div>
        </div>
      </div>
    </AppFrame>
  );
}
