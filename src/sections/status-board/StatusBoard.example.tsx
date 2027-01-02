import { type Service, StatusBoard } from "kitaloo/status-board";

const days = (bad: Readonly<Record<number, number>>, measured = 30) =>
  Array.from({ length: 30 }, (_, i) => (i < 30 - measured ? null : (bad[i] ?? 1)));
const services: readonly Service[] = [
  { id: "app", name: "Workbench", state: "up", days: days({ 11: 0.97 }) },
  { id: "mail", name: "Messages to customers", state: "slow", days: days({ 4: 0.6, 29: 0.98 }) },
  { id: "door", name: "Door to the bank", state: "up", days: days({}, 12) },
];
export default function Example() {
  return (
    <StatusBoard
      level={3}
      services={services}
      checkedAt={new Date("2027-03-02T14:05:00")}
      past={[
        {
          id: "mail",
          title: "Messages arrive late",
          at: new Date("2027-03-02T13:20:00"),
          kind: "warn",
          text: "Our mail service is slow. Nothing is lost; everything goes out in order.",
        },
      ]}
    />
  );
}
