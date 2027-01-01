import { useState } from "react";
import { Pages } from "kitaloo/pages";

export default function Example() {
  const [page, setPage] = useState(4);
  return <Pages page={page} all={12} onChange={setPage} />;
}
