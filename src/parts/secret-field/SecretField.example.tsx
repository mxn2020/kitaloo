import { useState } from "react";
import { SecretField } from "kitaloo/secret-field";

export default function Example() {
  const [key, setKey] = useState("bench_5tRq9Lw2Vx7mKd0s");
  return (
    <>
      <SecretField
        label="Key for the till"
        value={key}
        onRenew={() => setKey(`bench_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`)}
      />
      <SecretField label="Key for the door" end="x7Qp" hint="Made on 3 March" />
    </>
  );
}
