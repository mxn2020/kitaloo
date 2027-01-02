import { useState } from "react";
import { Button } from "kitaloo/button";
import { Card } from "kitaloo/card";
import { DisplaySettings, useDisplay } from "kitaloo/display-settings";
import { Form, useForm } from "kitaloo/form";
import { PageHead } from "kitaloo/page-head";
import { Segments } from "kitaloo/segments";
import { Select } from "kitaloo/select";
import { Page } from "kitaloo/stack";
import { TextField } from "kitaloo/text-field";
import { change, startAfresh, useShed } from "../state";
import { type Ending, endingNow, setEnding } from "../tools";
import { type Language, LANGUAGES, useWord } from "../words";

interface SettingsPageProps {
  language: Language;
  setLanguage: (language: Language) => void;
}
export function SettingsPage({ language, setLanguage }: SettingsPageProps) {
  const word = useWord();
  const { mail, name } = useShed();
  const [display, setDisplay] = useDisplay("shed.display");
  const [ending, putEnding] = useState<Ending>(endingNow);
  const form = useForm({
    start: { name },
    check: (v) => ({ name: v.name.trim().length < 2 && word("set.name.wrong") }),
    onSave: (v) => change({ name: v.name.trim() }),
  });
  return (
    <Page width="text">
      <PageHead
        title={word("settings")}
        lead={mail}
        actions={mail && <Button onClick={startAfresh}>{word("signOut")}</Button>}
      />
      <Card title={word("set.name")}>
        <Form form={form} saveLabel={word("set.save")}>
          <TextField
            label={word("set.name.label")}
            hint={word("set.name.hint")}
            autoComplete="name"
            {...form.bind("name")}
          />
        </Form>
      </Card>
      <Card title={word("set.look")}>
        <DisplaySettings value={display} onChange={setDisplay} />
      </Card>
      <Card title={word("set.language")}>
        <Select
          label={word("set.language")}
          isLabelHidden
          options={LANGUAGES}
          value={language}
          onChange={setLanguage}
        />
      </Card>
      <Card title={word("set.try")} lead={word("set.try.text")}>
        <Segments
          label={word("set.try")}
          isLabelHidden
          isWide
          value={ending}
          onChange={(next) => {
            setEnding(next);
            putEnding(next);
          }}
          options={[
            { value: "usual", label: word("set.usual") },
            { value: "empty", label: word("set.empty") },
            { value: "broken", label: word("set.broken") },
          ]}
        />
      </Card>
    </Page>
  );
}
