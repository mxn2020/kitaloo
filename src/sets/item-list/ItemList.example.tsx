import { useState } from "react";
import { Badge } from "kitaloo/badge";
import { IconStar } from "kitaloo/icon";
import { IconButton } from "kitaloo/icon-button";
import { Item, ItemList } from "kitaloo/item-list";

const bikes = [
  { id: "a", title: "City bike, blue", note: "Karl Drais, new brakes", isReady: true },
  { id: "b", title: "Cargo bike", note: "Mary Jackson, waits for a chain", isReady: false },
  { id: "c", title: "Race bike", note: "Ada Lovelace, front wheel", isReady: true },
];

export default function Example() {
  const [stars, setStars] = useState<readonly string[]>(["b"]);
  return (
    <ItemList label="Repairs">
      {bikes.map(({ id, title, note, isReady }) => {
        const isOn = stars.includes(id);
        return (
          <Item
            key={id}
            title={title}
            note={note}
            href={`#${id}`}
            badge={isReady && <Badge kind="good">Ready</Badge>}
            actions={
              <IconButton
                label={`Star: ${title}`}
                isOn={isOn}
                onClick={() => setStars(isOn ? stars.filter((one) => one !== id) : [...stars, id])}
              >
                <IconStar />
              </IconButton>
            }
          />
        );
      })}
    </ItemList>
  );
}
