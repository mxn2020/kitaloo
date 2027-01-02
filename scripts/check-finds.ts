/**
 * Words that somebody types who does not know our names yet, and what has to be among the first five answers. The
 * search of the website and that of assistants are the same. Run: npx tsx scripts/check-finds.ts
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { searchParts } from "../site/search";
import { root } from "./source";

const WANTED: Readonly<Record<string, string>> = {
  "opening hours": "hours-field",
  Öffnungszeiten: "hours-field",
  "time slots": "slot-field",
  appointment: "slot-field",
  booking: "slot-field",
  summary: "facts",
  "key value": "facts",
  "description list": "facts",
  details: "facts",
  stat: "figures",
  dashboard: "figures",
  kpi: "figures",
  chart: "figures",
  graph: "figures",
  sparkline: "figures",
  money: "number-field",
  currency: "number-field",
  price: "number-field",
  amount: "number-field",
  "phone number": "text-field",
  address: "text-field",
  "line items": "rows-field",
  "repeat fields": "rows-field",
  layout: "stack",
  spacing: "stack",
  heading: "text",
  "two columns": "beside",
  aside: "beside",
  sticky: "beside",
  sidebar: "app-frame",
  navigation: "app-frame",
  router: "app-frame",
  modal: "dialog",
  drawer: "sheet",
  loading: "skeleton",
  "table filter": "filter-bar",
  pagination: "pages",
  excel: "data-table",
  Tabelle: "data-table",
  calendar: "date-field",
  Kalender: "date-field",
  month: "date-field",
  gallery: "item-list",
  members: "item-list",
  alert: "banner",
  notification: "toast",
  chips: "tags-field",
  toggle: "switch",
  dropdown: "select",
  "save bar": "form",
  "unsaved changes": "form",
  upload: "file-drop",
  total: "facts",
  "dark mode": "display-settings",
  theme: "display-settings",
  invoice: "plans",
  Preis: "number-field",
  bulk: "data-table",
  "searchable select": "combobox",
  "delivery address": "text-field",
  "line chart": "figures",
  "zwei Spalten": "beside",
  Artikel: "rows-field",
  birthday: "date-field",
  "format date": "date-field",
  "from to": "time-field",
  "time range": "time-field",
  period: "time-field",
  attendance: "segments",
  rsvp: "segments",
  "star rating": "rating",
  "upload photo": "file-drop",
  "chat bubble": "message-thread",
  "colour picker": "colour-field",
  "price table": "plan-cards",
  agenda: "timeline",
};
const list = JSON.parse(readFileSync(join(root, "public/parts.json"), "utf8")) as {
  name: string;
  what: string;
}[];
const missed = Object.entries(WANTED).filter(
  ([words, name]) => !searchParts(list, words, 5).some((one) => one.name === name),
);
for (const [words, name] of missed)
  console.error(
    `"${words}" does not lead to ${name}, but to: ${
      searchParts(list, words, 5)
        .map((one) => one.name)
        .join(", ") || "nothing"
    }`,
  );
console.log(`finds: ${Object.keys(WANTED).length} words, ${missed.length} missed`);
if (missed.length) process.exitCode = 1;
