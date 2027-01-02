import { type ReactNode, useEffect, useState } from "react";
import { AppFrame } from "kitaloo/app-frame";
import { Button } from "kitaloo/button";
import { useDisplay } from "kitaloo/display-settings";
import { IconHome, IconPart, IconSettings, IconUser } from "kitaloo/icon";
import { Kit } from "kitaloo/kit";
import { NotFound } from "kitaloo/not-found";
import { PageCatcher } from "kitaloo/page-catcher";
import { Toaster } from "kitaloo/toast";
import { SettingsPage } from "./pages/SettingsPage";
import { SignInPage } from "./pages/SignInPage";
import { StartPage } from "./pages/StartPage";
import { ToolsPage } from "./pages/ToolsPage";
import { go, useHere, useShed } from "./state";
import { shed } from "./theme";
import { KIT_WORDS, type Language, LANGUAGES, Spoken, useWord, WORDS } from "./words";

const spokenHere = (): Language =>
  navigator.languages.flatMap((one) => LANGUAGES.filter(({ value }) => one.startsWith(value)))[0]
    ?.value ?? "en";

/** A complete small app: start page, sign-in, a list with filters, settings, and what is shown when something is empty or broken. */
export function App({ language: first, foot }: { language?: Language; foot?: ReactNode }) {
  const [display] = useDisplay("shed.display");
  const [language, setLanguage] = useState<Language>(first ?? spokenHere);
  const [kitWords, setKitWords] = useState<Readonly<Record<string, string>>>({});
  useEffect(() => {
    let isOver = false;
    // Without them the kit speaks English; the app works all the same.
    KIT_WORDS[language]()
      .then((words) => !isOver && setKitWords(words))
      .catch(() => undefined);
    return () => {
      isOver = true;
    };
  }, [language]);
  return (
    <Kit theme={shed} mode={display.mode} language={language} words={kitWords} onGo={go}>
      <Spoken value={WORDS[language]}>
        <Frame language={language} setLanguage={setLanguage} foot={foot} />
      </Spoken>
      <Toaster />
    </Kit>
  );
}
interface FrameProps {
  language: Language;
  setLanguage: (language: Language) => void;
  foot?: ReactNode;
}
function Frame({ language, setLanguage, foot }: FrameProps) {
  const word = useWord();
  const { mail } = useShed();
  const { path, search } = useHere();
  const [, first = "", second = ""] = path.split("/");
  const page =
    first === "" ? (
      <StartPage />
    ) : first === "tools" ? (
      <ToolsPage search={search} open={second} />
    ) : first === "settings" ? (
      <SettingsPage language={language} setLanguage={setLanguage} />
    ) : first === "sign-in" ? (
      <SignInPage />
    ) : (
      <NotFound homeHref="#/" />
    );
  return (
    <AppFrame
      brand="Shed"
      foot={foot}
      homeHref="#/"
      here={first || "start"}
      places={[
        { id: "start", label: word("start"), href: "#/", icon: <IconHome /> },
        { id: "tools", label: word("tools"), href: "#/tools", icon: <IconPart /> },
        { id: "settings", label: word("settings"), href: "#/settings", icon: <IconSettings /> },
      ]}
      tools={
        first !== "sign-in" &&
        !mail && (
          <Button href="#/sign-in" icon={<IconUser />}>
            {word("signIn")}
          </Button>
        )
      }
    >
      <PageCatcher page={path} homeHref="#/">
        {page}
      </PageCatcher>
    </AppFrame>
  );
}
