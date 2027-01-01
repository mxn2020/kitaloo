import { ScrollArea } from "kitaloo/scroll-area";

const lines = Array.from(
  { length: 24 },
  (_, i) => `${8 + Math.floor(i / 4)}:${(i % 4) * 15 || "00"}  Bench ${(i % 3) + 1} free`,
);

export default function Example() {
  return (
    <ScrollArea height="11rem" label="Free benches today">
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </ScrollArea>
  );
}
