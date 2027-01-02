import { Changelog } from "kitaloo/changelog";

export default function Example() {
  return (
    <Changelog
      level={3}
      most={2}
      releases={[
        {
          version: "2.1.0",
          day: new Date("2027-03-02"),
          title: "Bills go out by themselves",
          groups: [
            { kind: "new", points: ["A bill is mailed when the bike is picked up"] },
            { kind: "mended", points: ["The price of a tube was shown twice"] },
            { kind: "todo", points: ["Write your account number under Settings, Bills"] },
          ],
        },
        {
          version: "2.0.0",
          day: new Date("2027-02-10"),
          groups: [{ kind: "better", points: ["The list of repairs opens twice as fast"] }],
        },
        {
          version: "1.9.0",
          day: new Date("2027-01-20"),
          groups: [{ kind: "new", points: ["Photos of each bike"] }],
        },
      ]}
    />
  );
}
