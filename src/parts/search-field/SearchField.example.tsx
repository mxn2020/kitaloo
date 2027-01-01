import { useState } from "react";
import { SearchField } from "kitaloo/search-field";

export default function Example() {
  const [words, setWords] = useState("front wheel");
  return <SearchField label="Search repairs" value={words} onChange={setWords} />;
}
