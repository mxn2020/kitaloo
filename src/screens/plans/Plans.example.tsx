import { useState } from "react";
import { type Plan, Plans, type Subscription } from "kitaloo/plans";

const plans: readonly Plan[] = [
  { id: "one", name: "One bench", points: ["50 repairs a month", "1 person"] },
  {
    id: "shop",
    name: "Shop",
    month: 1900,
    year: 19000,
    isAdvised: true,
    points: ["Repairs without limit", "8 people", "Messages to customers"],
  },
];
const wait = () => new Promise((done) => setTimeout(done, 600));

export default function Example() {
  const [now, setNow] = useState<Subscription>({
    planId: "shop",
    period: "month",
    until: new Date(2027, 2, 31),
  });
  return (
    <Plans
      plans={plans}
      now={now}
      bills={[
        {
          id: "7",
          day: new Date(2027, 1, 28),
          label: "Shop, March",
          cents: 1900,
          href: "#invoice",
        },
      ]}
      adapter={{
        buy: wait,
        checkCode: async (code) =>
          code.toUpperCase() === "SPRING" ? "3 months for half the price" : null,
        cancel: async () => {
          await wait();
          setNow({ ...now, isCancelled: true });
        },
        resume: async () => {
          await wait();
          setNow({ ...now, isCancelled: false });
        },
      }}
    />
  );
}
