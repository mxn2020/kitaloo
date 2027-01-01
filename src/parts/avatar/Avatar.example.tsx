import { Avatar, AvatarStack } from "kitaloo/avatar";

const crew = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Mary Jackson",
  "Karl Drais",
  "Hedy Lamarr",
];

export default function Example() {
  return (
    <>
      <Avatar name="Karl Drais" size="3rem" />
      <Avatar name="Ada Lovelace" />
      <AvatarStack people={crew.map((name) => ({ name }))} most={4} />
    </>
  );
}
