import { useEffect } from "react";
import { Link } from "kitaloo/link";
import { App } from "../../example/App";
import { shed } from "../../example/theme";
import { loadFonts } from "../fonts";
import { REPO } from "../routes";
import { useSite } from "../store";
import { useSay } from "../words";

/** The example app on the whole window, as it would stand on a server of its own. */
export default function Example() {
  const say = useSay();
  useEffect(() => {
    loadFonts(shed);
  }, []);
  return (
    <App
      language={useSite().language}
      foot={
        <>
          <Link href="/">{say("example.back")}</Link>
          {" · "}
          <Link href={`${REPO}/tree/main/example`} target="_blank">
            {say("example.source")}
          </Link>
        </>
      }
    />
  );
}
