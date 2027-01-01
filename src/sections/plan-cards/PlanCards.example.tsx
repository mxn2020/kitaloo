import { type Plan, PlanCards } from "kitaloo/plan-cards";

const plans: readonly Plan[] = [
  {
    id: "one",
    name: "One bench",
    lead: "For a small shop",
    points: ["50 repairs a month", "1 person"],
  },
  {
    id: "shop",
    name: "Shop",
    lead: "For a team that knows its customers",
    month: 1900,
    year: 19000,
    isAdvised: true,
    points: ["Repairs without limit", "8 people", "Messages to customers"],
  },
  {
    id: "chain",
    name: "Chain",
    lead: "Several shops, one list",
    month: 5900,
    year: 59000,
    points: ["Everything in Shop", "Up to 10 shops", "Your own domain"],
  },
];

export default function Example() {
  return (
    <PlanCards
      plans={plans}
      current="one"
      level={3}
      onChoose={() => undefined}
      compare={[
        { label: "People", has: { one: 1, shop: 8, chain: 60 } },
        { label: "Messages to customers", has: { shop: true, chain: true } },
      ]}
    />
  );
}
