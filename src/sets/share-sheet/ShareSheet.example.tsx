import { useState } from "react";
import { Button } from "kitaloo/button";
import { IconShare } from "kitaloo/icon";
import { ShareSheet } from "kitaloo/share-sheet";

const soon = () => new Promise<void>((done) => setTimeout(done, 500));
export default function Example() {
  const [link, setLink] = useState<string | null>(null);
  const [who, setWho] = useState("link");
  return (
    <ShareSheet
      trigger={<Button icon={<IconShare />}>Share the bill</Button>}
      name="Bill 1048"
      link={link}
      onMake={() => soon().then(() => setLink("https://bench.example/s/4kTq9"))}
      onStop={() => soon().then(() => setLink(null))}
      access={[
        { value: "link", label: "Anyone with the link" },
        { value: "shop", label: "Only people of the shop" },
      ]}
      accessValue={who}
      onAccess={(next) => soon().then(() => setWho(next))}
    />
  );
}
