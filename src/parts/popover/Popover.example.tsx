import { Button } from "kitaloo/button";
import { CopyButton } from "kitaloo/copy-button";
import { Popover } from "kitaloo/popover";
import { Switch } from "kitaloo/switch";

export default function Example() {
  return (
    <Popover trigger={<Button>Share</Button>} title="Share this list" align="start">
      <Switch label="Everybody with the link may read" start />
      <CopyButton text="https://example.com/list/42" label="Copy link" />
    </Popover>
  );
}
