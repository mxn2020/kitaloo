import { IconPencil, IconStar, IconTrash } from "kitaloo/icon";
import { IconButton } from "kitaloo/icon-button";

export default function Example() {
  return (
    <>
      <IconButton label="Rename">
        <IconPencil />
      </IconButton>
      <IconButton label="Keep at the top" kind="plain">
        <IconStar />
      </IconButton>
      <IconButton label="Delete" kind="danger">
        <IconTrash />
      </IconButton>
    </>
  );
}
