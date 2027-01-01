import {
  drawIcon,
  IconCalendar,
  IconHome,
  IconKey,
  IconMail,
  IconPaint,
  IconSearch,
} from "kitaloo/icon";

// Your own icon takes its stroke and line ends from the theme as well.
const IconLeaf = drawIcon(<path d="M5 19C5 9 10 5 20 4c0 10-4 15-13 15M5 21c1-5 4-8 9-10" />);

export default function Example() {
  return (
    <span style={{ fontSize: "1.75rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
      <IconHome />
      <IconSearch />
      <IconCalendar />
      <IconMail />
      <IconKey />
      <IconPaint />
      <IconLeaf label="Organic" />
    </span>
  );
}
