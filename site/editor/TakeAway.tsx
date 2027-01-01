import { useState } from "react";
import { Button } from "kitaloo/button";
import { CopyButton } from "kitaloo/copy-button";
import { download } from "kitaloo/data-table";
import { Dialog } from "kitaloo/dialog";
import { Tabs } from "kitaloo/tabs";
import { TextArea } from "kitaloo/text-area";
import { readTheme, type Theme, themeCss } from "kitaloo/theme";
import { Code } from "../show/Code";
import { addressOf, setTheme } from "../store";
import { useSay } from "../words";

const quoteFree = (text: string) => text.replace(/^(\s*)"([a-zA-Z_]\w*)":/gm, "$1$2:");
const fileOf = (theme: Theme) =>
  `import type { Theme } from "kitaloo/theme";\n\nexport const theme: Theme = ${quoteFree(JSON.stringify(theme, null, 2))};\n`;

/** The look as a file, as CSS or as an address, and the way back in. */
export function TakeAway({ theme }: { theme: Theme }) {
  const say = useSay();
  const [text, setText] = useState("");
  const [isWrong, setIsWrong] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const ts = fileOf(theme);
  const css = themeCss(theme);
  const use = () => {
    let found: Theme | null = null;
    try {
      found = readTheme(JSON.parse(text));
    } catch {
      // No JSON: told below.
    }
    setIsWrong(!found);
    if (!found) return;
    setTheme(found);
    setIsOpen(false);
    setText("");
  };
  const tab = (code: string, name: string, type: string) => (
    <div className="take">
      <Code code={code} label={name} />
      <Button size="small" onClick={() => download(name, code, type)}>
        {say("edit.file")}
      </Button>
    </div>
  );
  return (
    <div className="take">
      <div className="row">
        <Dialog
          size="big"
          title={say("edit.take")}
          trigger={<Button kind="main">{say("edit.take")}</Button>}
        >
          <Tabs
            label={say("edit.take")}
            tabs={[
              { value: "ts", label: say("edit.ts"), content: tab(ts, "theme.ts", "text/plain") },
              { value: "css", label: say("edit.css"), content: tab(css, "theme.css", "text/css") },
              {
                value: "json",
                label: "JSON",
                content: tab(JSON.stringify(theme, null, 2), "theme.json", "application/json"),
              },
            ]}
          />
        </Dialog>
        <Dialog
          title={say("edit.paste")}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          trigger={<Button>{say("edit.paste")}</Button>}
          actions={
            <Button kind="main" onClick={use}>
              {say("edit.paste.do")}
            </Button>
          }
        >
          <TextArea
            label="JSON"
            hint={say("edit.paste.hint")}
            error={isWrong && say("edit.paste.bad")}
            rows={6}
            spellCheck={false}
            value={text}
            onChange={(next) => {
              setText(next);
              setIsWrong(false);
            }}
          />
        </Dialog>
      </div>
      <div className="row">
        <CopyButton text={() => addressOf(theme)} label={say("edit.link")} />
      </div>
    </div>
  );
}
