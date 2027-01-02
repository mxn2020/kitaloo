import { useState } from "react";
import { NotFound } from "kitaloo/not-found";

export default function Example() {
  const [words, setWords] = useState("");
  return (
    <>
      <NotFound
        homeHref="#start"
        near={[
          { label: "Repairs", href: "#repairs" },
          { label: "Repair stand", href: "#stand" },
        ]}
        onSearch={setWords}
      />
      {words && <p role="status">Searched: {words}</p>}
    </>
  );
}
