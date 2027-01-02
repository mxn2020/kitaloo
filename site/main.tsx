import "./site.css";
import "./pages.css";
import "./more.css";
import "./editor/editor.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { listenForFinder } from "./finder/open";
import { loadFreshAfterRelease } from "./fresh";
import { languageNow, startSite } from "./store";
import { loadWords } from "./words";

loadFreshAfterRelease();
startSite();
listenForFinder();
const root = document.getElementById("root");
// Without its words the page stands there in English; that is better than not at all.
void loadWords(languageNow())
  .catch(() => undefined)
  .then(() => {
    if (!root) return;
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
