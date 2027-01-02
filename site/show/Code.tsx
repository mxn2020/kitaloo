import type { ReactNode } from "react";
import { CopyButton } from "kitaloo/copy-button";

const KINDS =
  /((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|function|const|return|type|interface|async|await|new|throw|if)\b|(<\/?[A-Z]\w*)/g;
/** Comments, texts, words of the language and parts of the kit are set apart; weight and colour, no more. */
function marked(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const hit of code.matchAll(KINDS)) {
    out.push(code.slice(at, hit.index));
    const kind = hit[1] ? "note" : hit[2] ? "text" : hit[3] ? "word" : "part";
    out.push(
      <span key={hit.index} data-code={kind}>
        {hit[0]}
      </span>,
    );
    at = hit.index + hit[0].length;
  }
  return [...out, code.slice(at)];
}
export function Code({ code, label }: { code: string; label?: string }) {
  return (
    <div className="code">
      <div className="code-bar">
        <span>{label}</span>
        <CopyButton text={code} kind="quiet" />
      </div>
      <pre tabIndex={0} translate="no">
        <code>{marked(code.trimEnd())}</code>
      </pre>
    </div>
  );
}
