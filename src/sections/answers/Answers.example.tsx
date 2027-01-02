import { Answers } from "kitaloo/answers";

export default function Example() {
  return (
    <Answers
      canSearch
      level={3}
      otherwise="Call us: we are at the desk from 9 to 18."
      items={[
        {
          id: "example-paying",
          group: "Money",
          question: "How can I pay?",
          answer: "By card at the desk, or within 14 days by bank transfer.",
        },
        {
          id: "example-price",
          group: "Money",
          question: "When do I know the price?",
          answer: "Before we begin. If it turns out to be more, we call you first.",
        },
        {
          id: "example-wait",
          group: "Repairs",
          question: "Can I wait for my bike?",
          answer: "Yes, small repairs take about an hour.",
        },
      ]}
    />
  );
}
