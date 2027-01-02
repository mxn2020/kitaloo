import { useState } from "react";
import { ConnectAi, type SavedKey } from "kitaloo/connect-ai";

const soon = () => new Promise<void>((done) => setTimeout(done, 500));
export default function Example() {
  const [keys, setKeys] = useState<readonly SavedKey[]>([]);
  return (
    <ConnectAi
      builtIn={<p>Writes the text of a bill from your notes. 50 texts a month are included.</p>}
      providers={[
        { id: "one", name: "First AI", sample: "sk-…" },
        { id: "two", name: "Second AI" },
      ]}
      keys={keys}
      assistant={{
        address: "https://bench.example/mcp",
        clients: [
          {
            name: "A program with a settings file",
            code: '{ "mcpServers": { "bench": { "url": "https://bench.example/mcp" } } }',
          },
        ],
      }}
      adapter={{
        saveKey: async (providerId, key) => {
          await soon();
          if (key.length < 8) throw new Error("This key is too short to be one.");
          setKeys((old) => [
            ...old.filter((one) => one.providerId !== providerId),
            { providerId, end: key.slice(-4) },
          ]);
        },
        removeKey: async (providerId) => {
          await soon();
          setKeys((old) => old.filter((one) => one.providerId !== providerId));
        },
      }}
    />
  );
}
