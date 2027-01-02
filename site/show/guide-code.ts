import weights from "../../scripts/weights.json";
import start from "../made/start.json";

const line = ({ units, js, css }: { units: number; js: number; css: number }) =>
  `${String(units).padStart(5)}   ${js.toFixed(1).padStart(6)} kB   ${css.toFixed(1).padStart(5)} kB`;

export const GUIDE_CODE: Readonly<Record<string, string>> = {
  install: start.vite.run,
  start: `${start.vite.files["src/main.tsx"]}\n${start.vite.files["src/App.tsx"]}`,
  brand: start.vite.files["src/look.ts"],
  theme: `import { type Theme, themeCss } from "kitaloo/theme";

export const harbour: Theme = {
  name: "Harbour",
  colour: {
    accent: { light: "#0b5468", dark: "#7dd3e4" },
    ground: "#f1f6f6",
  },
  type: { body: '"Figtree Variable", sans-serif', scale: 1.25, labels: "caps" },
  shape: { corner: 8, border: 1 },
  texture: "grid",
  looks: { button: "plate", frame: "rail" },
};

// As a file, for instance while building:
themeCss(harbour);`,
  layers: `/* The first line of your CSS: the order of all layers. */
@layer reset, kitaloo;

@layer reset {
  * { margin: 0; padding: 0; }
}

/* Outside a layer: stronger than the kit. */
.checkout [data-k="button"] { text-transform: lowercase; }`,
  values: `const [city, setCity] = useState<string | null>(null);

<Select
  label="City"
  options={cities}
  value={city}
  onChange={setCity}
  error={!city && "Choose the city you live in"}
/>

// Or let it hold its value:
<Switch label="Quiet at night" start />`,
  form: `const form = useForm({
  start: { name: "", mail: "" },
  check: (v) => ({ name: !v.name && "How shall we call you?" }),
  onSave: async (v) => {
    const answer = await save(v);
    if (answer.taken) return { mail: "Somebody uses this address already" };
  },
});

<Form form={form} saveLabel="Create">
  <TextField label="Name" {...form.bind("name")} />
  <TextField label="Mail" type="email" {...form.bind("mail")} />
</Form>`,
  question: `import { ask, confirm, Questions } from "kitaloo/question";

// Once in the app, inside the Kit:
<Questions />

// Anywhere:
const isSure = await confirm({
  title: "Delete 3 invoices?",
  lead: "They are gone for good.",
  doLabel: "Delete invoices",
  isDanger: true,
});
const name = await ask({ title: "Rename", label: "Name", doLabel: "Save" });`,
  adapter: `<SignIn
  brand="Harbour"
  adapter={{
    signIn: (mail, password) => api.signIn(mail, password),
    sendCode: (mail) => api.sendCode(mail),
    enterCode: (mail, code) => api.enterCode(mail, code),
    startAfresh: () => {
      location.assign("/");
      return "leaving";
    },
    onDone: (me) => navigate("/repairs"),
  }}
/>`,
  router: `<Kit onGo={navigate}>
  <App />
</Kit>

import { readFilters, writeFilters } from "kitaloo/filter-bar";

<FilterBar
  kinds={kinds}
  value={readFilters(location.search, kinds)}
  onChange={(next) => navigate("/invoices" + writeFilters(next))}
/>`,
  server: `${start.next.run}
${start.next.files["app/layout.tsx"]}
${start.next.files["app/page.tsx"]}
// A server of your own with Vite, in vite.config.ts:
ssr: { noExternal: ["kitaloo"] }`,
  weight: `parts      script     style
${weights.map(line).join("\n")}`,
  words: `import { de } from "kitaloo/words/de";

<Kit language="de" words={{ ...de, "table.empty": "Noch keine Boote" }}>
  <App />
</Kit>

import { ar } from "kitaloo/words/ar";

<Kit direction="rtl" language="ar" words={ar}>`,
  ai: `Read https://<this site>/llms.txt first.
Before you use a part, read /parts/<name>.json.

// for instance /parts/data-table.json
{
  "name": "data-table",
  "import": "import { DataTable } from \\"kitaloo/data-table\\";",
  "parts": [{ "props": [ … ] }],
  "variables": [ … ],
  "example": "…"
}`,
};
