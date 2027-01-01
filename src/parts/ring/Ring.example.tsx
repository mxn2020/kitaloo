import { Ring } from "kitaloo/ring";

export default function Example() {
  return (
    <>
      <Ring label="Lessons done" value={7} max={12}>
        7/12
      </Ring>
      <Ring label="Battery" value={84} size="5rem" />
    </>
  );
}
