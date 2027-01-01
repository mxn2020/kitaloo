import { Accordion } from "kitaloo/accordion";

export default function Example() {
  return (
    <Accordion
      start={["pay"]}
      items={[
        {
          value: "pay",
          title: "How can I pay?",
          content: "By card at the desk, or within 14 days by bank transfer.",
        },
        {
          value: "wait",
          title: "Can I wait for my bike?",
          content: "Yes, small repairs take about an hour.",
        },
        {
          value: "old",
          title: "What happens to old parts?",
          content: "We recycle the metal. Ask if you want to keep them.",
        },
      ]}
    />
  );
}
