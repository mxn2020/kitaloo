/** The steps of the README between `<!-- start:name -->` and its end: what to run, and files with their path in the first line. */
export interface Steps {
  run: string;
  files: Record<string, string>;
}
export function stepsOf(readme: string, name: string): Steps {
  const part = readme.split(`<!-- start:${name} -->`)[1]?.split(`<!-- /start:${name} -->`)[0];
  if (!part) throw new Error(`README.md has no steps for ${name}`);
  const out: Steps = { run: "", files: {} };
  for (const [, kind, code = ""] of part.matchAll(/```(\w+)\n([\s\S]*?)```/g)) {
    if (kind === "sh") {
      out.run += code;
      continue;
    }
    const path = /^\/\/ (\S+)\n/.exec(code)?.[1];
    if (!path) throw new Error(`README.md, ${name}: a block does not say which file it is`);
    out.files[path] = code;
  }
  return out;
}
