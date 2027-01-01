import { SplitButton } from "kitaloo/split-button";

export default function Example() {
  return (
    <SplitButton
      kind="main"
      moreLabel="Other ways to publish"
      items={[
        { label: "Publish tomorrow at 9", keys: "mod+shift+p" },
        { label: "Publish for members only", hint: "1,240 people" },
        "line",
        { label: "Save as draft" },
      ]}
    >
      Publish
    </SplitButton>
  );
}
