import { useState } from "react";
import { CodeInput } from "kitaloo/code-input";

export default function Example() {
  const [code, setCode] = useState("");
  const [news, setNews] = useState("Any six digits will do here");
  return (
    <CodeInput
      label="Code from the mail"
      hint={news}
      value={code}
      onChange={setCode}
      onDone={(all) => setNews(`${all} went off by itself`)}
    />
  );
}
