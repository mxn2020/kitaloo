import { useState } from "react";
import { Rating } from "kitaloo/rating";

export default function Example() {
  const [stars, setStars] = useState(4);
  return (
    <>
      <Rating label="How was the repair?" value={stars} onChange={setStars} />
      <Rating value={3.5} isReadOnly />
    </>
  );
}
