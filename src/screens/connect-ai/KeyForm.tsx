import { type FormEvent, useState } from "react";
import { Banner } from "../../parts/banner/Banner";
import { Button } from "../../parts/button/Button";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconTrash } from "../../parts/icon/icons";
import { Link } from "../../parts/link/Link";
import { PasswordField } from "../../parts/password-field/PasswordField";
import { Select } from "../../parts/select/Select";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";
import type { AiProvider, ConnectAiAdapter, SavedKey } from "./ConnectAi";

interface KeyFormProps {
  providers: readonly AiProvider[];
  keys: readonly SavedKey[];
  adapter: ConnectAiAdapter;
}
/** Keys of one's own: those that are saved, and a place for a new one. */
export function KeyForm({ providers, keys, adapter }: KeyFormProps) {
  const say = useWords(enSite);
  const [providerId, setProviderId] = useState(providers[0]?.id ?? "");
  const [key, setKey] = useState("");
  const [work, setWork] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [news, setNews] = useState<{ kind: "good" | "bad"; text: string }>();
  const provider = providers.find((one) => one.id === providerId);
  const run = async (name: string, job: () => Promise<unknown>, done: string) => {
    if (work) return false;
    setWork(name);
    setNews(undefined);
    setError(undefined);
    try {
      await job();
      setNews({ kind: "good", text: done });
      return true;
    } catch (fault) {
      const text = fault instanceof Error && fault.message ? fault.message : say("ai.failed");
      if (name === "save") setError(text);
      else setNews({ kind: "bad", text });
      return false;
    } finally {
      setWork(null);
    }
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    const text = key.trim();
    const { saveKey } = adapter;
    if (!text) return setError(say("ai.key.empty"));
    if (!saveKey) return;
    // A saved key has no business in the page any more.
    if (await run("save", () => saveKey(providerId, text), say("ai.key.saved"))) setKey("");
  };
  return (
    <>
      {keys.length > 0 && (
        <ul data-k="ai-keys">
          {keys.map((one) => {
            const name = providers.find((other) => other.id === one.providerId)?.name;
            const { removeKey } = adapter;
            return (
              <li key={one.providerId}>
                <strong>{name ?? one.providerId}</strong>
                <span>{say("ai.key.has", { end: one.end })}</span>
                {removeKey && (
                  <IconButton
                    label={say("ai.key.remove", { name: name ?? one.providerId })}
                    isBusy={work === one.providerId}
                    onClick={() =>
                      void run(
                        one.providerId,
                        () => removeKey(one.providerId),
                        say("ai.key.removed"),
                      )
                    }
                  >
                    <IconTrash />
                  </IconButton>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {news && <Banner kind={news.kind}>{news.text}</Banner>}
      {adapter.saveKey && (
        <form data-k="ai-form" noValidate onSubmit={(event) => void save(event)}>
          {providers.length > 1 && (
            <Select
              label={say("ai.provider")}
              options={providers.map((one) => ({ value: one.id, label: one.name }))}
              value={providerId}
              onChange={(next) => {
                setProviderId(next);
                setError(undefined);
              }}
            />
          )}
          <PasswordField
            label={say("ai.key")}
            autoComplete="off"
            placeholder={provider?.sample}
            value={key}
            error={error}
            onChange={(next) => {
              setKey(next);
              setError(undefined);
            }}
          />
          {provider?.keyHref && (
            <p>
              <Link href={provider.keyHref} target="_blank">
                {say("ai.key.get")}
              </Link>
            </p>
          )}
          <Button type="submit" kind="main" isBusy={work === "save"}>
            {say("ai.key.save")}
          </Button>
        </form>
      )}
    </>
  );
}
